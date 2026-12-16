
import {
  useEffect,
  useState,
  type FormEvent
} from 'react';

import {
  UserRoundPlus,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  GraduationCap
} from 'lucide-react';

type BatchOption = {
  batchCode: string;
  course: string;
};

type LearnerForm = {
  learnerId: string;
  name: string;
  email: string;
  phone: string;
  batchCode: string;
};

type ApiResult = {
  success: boolean;
  error?: string;
  data?: {
    batches?: BatchOption[];
    message?: string;
    learner?: {
      learnerId: string;
      name: string;
      email: string;
      batchCode: string;
    };
  };
};

const emptyForm: LearnerForm = {
  learnerId: '',
  name: '',
  email: '',
  phone: '',
  batchCode: ''
};

type Props = {
  onSessionExpired: () => void;
};

export default function LearnerManagement({
  onSessionExpired
}: Props) {

  const [form, setForm] = useState<LearnerForm>(
    emptyForm
  );

  const [batches, setBatches] = useState<
    BatchOption[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [lastAdded, setLastAdded] = useState<
    ApiResult['data'] extends infer T ? T : never
  >(undefined);


  // ========================================
  // LOAD BATCHES FROM GOOGLE SHEETS
  // ========================================

  useEffect(() => {
    const controller = new AbortController();

    async function loadBatches() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(
          '/api/admin-learners',
          {
            method: 'GET',
            credentials: 'same-origin',
            cache: 'no-store',
            signal: controller.signal
          }
        );

        if (response.status === 401) {
          onSessionExpired();
          return;
        }

        const result =
          await response.json() as ApiResult;

        if (!response.ok || !result.success) {
          throw new Error(
            result.error ||
            'Unable to load available batches.'
          );
        }

        if (!controller.signal.aborted) {
          setBatches(result.data?.batches || []);
        }

      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load batches.'
          );
        }

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadBatches();

    return () => controller.abort();

  }, [onSessionExpired]);


  // ========================================
  // UPDATE FORM FIELDS
  // ========================================

  function updateField(
    field: keyof LearnerForm,
    value: string
  ) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));

    setError('');
    setSuccess('');
  }


  // ========================================
  // SAVE LEARNER
  // ========================================

  async function saveLearner(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(
        '/api/admin-learners',
        {
          method: 'POST',
          credentials: 'same-origin',
          cache: 'no-store',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({
            learnerId: form.learnerId.trim(),
            name: form.name.trim(),
            email: form.email.trim().toLowerCase(),
            phone: form.phone.trim(),
            batchCode: form.batchCode
          })
        }
      );

      if (response.status === 401) {
        onSessionExpired();
        return;
      }

      const result =
        await response.json() as ApiResult;

      if (!response.ok || !result.success) {
        throw new Error(
          result.error ||
          'Unable to save learner.'
        );
      }

      setLastAdded(result.data);

      setSuccess(
        'Learner successfully added to Google Sheets.'
      );

      setForm(emptyForm);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save learner.'
      );

    } finally {
      setSaving(false);
    }
  }


  // ========================================
  // FORM STYLES
  // ========================================

  const inputStyle = {
    width: '100%',
    boxSizing: 'border-box' as const,
    padding: '13px 15px',
    borderRadius: 12,
    border: '1px solid rgba(255,255,255,0.15)',
    background: 'rgba(255,255,255,0.055)',
    color: '#ffffff',
    fontSize: 14,
    outlineColor: '#a855f7'
  };

  const labelStyle = {
    display: 'grid',
    gap: 9,
    color: '#ddd6ef',
    fontSize: 13,
    fontWeight: 600
  };


  // ========================================
  // PAGE
  // ========================================

  return (
    <div style={{ color: '#f6f4ff' }}>

      {/* PAGE HEADING */}

      <div className="v-head">
        <div className="v-head-icon v-purple">
          <UserRoundPlus />
        </div>

        <div>
          <h1>Learner Management</h1>

          <p className="v-live">
            <span className="v-live-dot" />
            Manage learner registrations
          </p>
        </div>
      </div>


      {/* FORM CARD */}

      <div
        className="v-card v-card-purple"
        style={{
          maxWidth: 900,
          padding: 28
        }}
      >

        <h2 className="v-panel-title">
          <UserRoundPlus size={21} />
          Add New Learner
        </h2>

        <p
          style={{
            color: '#aaa5bd',
            marginBottom: 26,
            fontSize: 14,
            lineHeight: 1.7
          }}
        >
          Enter the learner details below.
          The information will be saved directly
          to the Learners sheet in Google Sheets.
        </p>


        {/* LOADING BATCHES */}

        {loading ? (

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              color: '#aaa5bd',
              padding: '20px 0'
            }}
          >
            <RefreshCw
              size={19}
              className="v-spin"
            />

            Loading available batches...
          </div>

        ) : (

          <form onSubmit={saveLearner}>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 22
              }}
            >

              {/* LEARNER ID */}

              <label style={labelStyle}>
                Learner ID *

                <input
                  style={inputStyle}
                  type="text"
                  value={form.learnerId}
                  onChange={event =>
                    updateField(
                      'learnerId',
                      event.target.value
                    )
                  }
                  placeholder="Enter unique learner ID"
                  maxLength={60}
                  required
                />
              </label>


              {/* LEARNER NAME */}

              <label style={labelStyle}>
                Learner Name *

                <input
                  style={inputStyle}
                  type="text"
                  value={form.name}
                  onChange={event =>
                    updateField(
                      'name',
                      event.target.value
                    )
                  }
                  placeholder="Enter learner's full name"
                  maxLength={150}
                  required
                />
              </label>


              {/* EMAIL */}

              <label style={labelStyle}>
                Email Address *

                <input
                  style={inputStyle}
                  type="email"
                  value={form.email}
                  onChange={event =>
                    updateField(
                      'email',
                      event.target.value
                    )
                  }
                  placeholder="learner@example.com"
                  maxLength={254}
                  required
                />
              </label>


              {/* PHONE */}

              <label style={labelStyle}>
                Phone Number

                <input
                  style={inputStyle}
                  type="tel"
                  value={form.phone}
                  onChange={event =>
                    updateField(
                      'phone',
                      event.target.value
                    )
                  }
                  placeholder="Enter phone number"
                  maxLength={20}
                />
              </label>


              {/* BATCH */}

              <label style={labelStyle}>
                Batch *

                <select
                  style={inputStyle}
                  value={form.batchCode}
                  onChange={event =>
                    updateField(
                      'batchCode',
                      event.target.value
                    )
                  }
                  required
                >
                  <option
                    value=""
                    style={{ color: '#111' }}
                  >
                    Select Batch
                  </option>

                  {batches.map(batch => (
                    <option
                      key={batch.batchCode}
                      value={batch.batchCode}
                      style={{ color: '#111' }}
                    >
                      {batch.batchCode}
                      {' — '}
                      {batch.course}
                    </option>
                  ))}

                </select>
              </label>

            </div>


            {/* ERROR MESSAGE */}

            {error && (
              <div
                role="alert"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  color: '#fb923c',
                  marginTop: 22,
                  fontSize: 14
                }}
              >
                <AlertCircle size={18} />
                {error}
              </div>
            )}


            {/* SUCCESS MESSAGE */}

            {success && (
              <div
                role="status"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  color: '#14d1c4',
                  marginTop: 22,
                  fontSize: 14
                }}
              >
                <CheckCircle2 size={19} />
                {success}
              </div>
            )}


            {/* SAVE BUTTON */}

            <div style={{ marginTop: 30 }}>
              <button
                type="submit"
                className="v-primary-button"
                disabled={
                  saving ||
                  batches.length === 0
                }
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  cursor: saving
                    ? 'wait'
                    : 'pointer'
                }}
              >
                {saving ? (
                  <RefreshCw
                    size={17}
                    className="v-spin"
                  />
                ) : (
                  <Save size={17} />
                )}

                {saving
                  ? 'Saving Learner...'
                  : 'Save Learner'}
              </button>
            </div>

          </form>
        )}


        {/* NO BATCHES */}

        {!loading &&
          batches.length === 0 &&
          !error && (
            <p style={{ color: '#fb923c' }}>
              No batches found in Google Sheets.
            </p>
          )}

      </div>


      {/* LAST ADDED LEARNER */}

      {lastAdded?.learner && (
        <div
          className="v-card v-card-teal"
          style={{
            maxWidth: 900,
            padding: 25,
            marginTop: 24
          }}
        >
          <h2 className="v-panel-title">
            <GraduationCap size={21} />
            Last Added Learner
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 20
            }}
          >
            <div>
              <small style={{ color: '#aaa5bd' }}>
                Learner ID
              </small>
              <p>{lastAdded.learner.learnerId}</p>
            </div>

            <div>
              <small style={{ color: '#aaa5bd' }}>
                Learner Name
              </small>
              <p>{lastAdded.learner.name}</p>
            </div>

            <div>
              <small style={{ color: '#aaa5bd' }}>
                Email
              </small>
              <p>{lastAdded.learner.email}</p>
            </div>

            <div>
              <small style={{ color: '#aaa5bd' }}>
                Batch
              </small>
              <p>{lastAdded.learner.batchCode}</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
