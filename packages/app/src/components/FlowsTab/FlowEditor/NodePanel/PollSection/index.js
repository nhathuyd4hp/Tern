import { DEFAULT_POLL_ATTEMPTS, DEFAULT_POLL_INTERVAL } from 'utils/flows';
import TimeoutField from '../../../TimeoutField';
import Conditions from '../Conditions';

// Sends the request again until its response holds what is asked, as for a job that finishes later. Without conditions it is sent once.
const PollSection = ({ node, result, fields, suggestions, disabled, onChange }) => {
  const { poll } = node;
  const setPoll = (next) => onChange({ ...node, poll: next.until.length ? next : undefined });

  return (
    <div className="panel-section" data-testid="node-poll">
      <div className="panel-subtitle">Wait until</div>
      <p className="panel-hint">The request is sent again until every condition holds. When they never do, the flow ends here.</p>
      <Conditions
        title={null}
        testId="poll-conditions"
        required={false}
        conditions={poll?.until || []}
        fields={fields}
        typedField="res.body."
        suggestions={suggestions}
        disabled={disabled}
        onChange={(until) => setPoll({ interval: DEFAULT_POLL_INTERVAL, attempts: DEFAULT_POLL_ATTEMPTS, ...poll, until })}
      />
      {poll && (
        <>
          <div className="timeout-row">
            <span className="input-name">Every (s)</span>
            <TimeoutField label="Seconds between two tries" value={poll.interval} placeholder={String(DEFAULT_POLL_INTERVAL)} disabled={disabled} onChange={(interval) => setPoll({ ...poll, interval })} />
          </div>
          <div className="timeout-row">
            <span className="input-name">At most</span>
            <TimeoutField label="Times the request is sent at most" value={poll.attempts} placeholder={String(DEFAULT_POLL_ATTEMPTS)} disabled={disabled} onChange={(attempts) => setPoll({ ...poll, attempts })} />
          </div>
        </>
      )}
      {result?.attempts > 1 && <div className="panel-hint" data-testid="poll-attempts">Last run: sent {result.attempts} times</div>}
    </div>
  );
};

export default PollSection;
