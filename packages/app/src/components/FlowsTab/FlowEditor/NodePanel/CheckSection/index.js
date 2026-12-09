import { IconCheck, IconX } from '@tabler/icons';
import { getConditionLabel } from 'utils/flows';
import Conditions from '../Conditions';
import StyledWrapper from './StyledWrapper';

const shown = (value) => (value === undefined ? 'nothing' : typeof value === 'string' ? value : JSON.stringify(value));

// What the response must hold for this request to pass in the flow, without touching the tests of the request itself.
const CheckSection = ({ node, result, fields, suggestions, disabled, onChange }) => (
  <StyledWrapper className="panel-section" data-testid="node-checks">
    <div className="panel-subtitle">Checks</div>
    <p className="panel-hint">The request fails in the flow when one of them does not hold; the flow still goes on.</p>
    <Conditions
      title={null}
      testId="check-conditions"
      required={false}
      conditions={node.checks || []}
      fields={fields}
      typedField="res.body."
      suggestions={suggestions}
      disabled={disabled}
      onChange={(checks) => onChange({ ...node, checks })}
    />
    {result?.checks?.length > 0 && (
      <ul className="check-results" data-testid="check-results">
        {result.checks.map((check, position) => (
          <li key={position} className={check.passed ? 'passed' : 'failed'}>
            {check.passed ? <IconCheck size={12} /> : <IconX size={12} />}
            <span>{getConditionLabel(check)}</span>
            {!check.passed && <span className="check-found">got {shown(check.found)}</span>}
          </li>
        ))}
      </ul>
    )}
  </StyledWrapper>
);

export default CheckSection;
