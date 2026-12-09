import React, { useState } from 'react';
import { IconAlertTriangle } from '@tabler/icons';
import StyledWrapper from './StyledWrapper';

const SHOWN = 5;

// Where the response differs from the schema the OpenAPI spec of the request documents for it (checked in the main process).
const ContractMismatch = ({ contract }) => {
  const [expanded, setExpanded] = useState(false);
  const { operation, errors } = contract;
  const shown = expanded ? errors : errors.slice(0, SHOWN);

  return (
    <StyledWrapper role="status" data-testid="contract-mismatch">
      <IconAlertTriangle size={16} strokeWidth={1.5} className="warning-icon" />
      <div className="mismatch-message">
        <div>
          The response does not match the spec of <code>{operation}</code>:
        </div>
        <ul className="mismatch-list">
          {shown.map((error, index) => (
            <li key={index}><code>{error.path}</code> {error.message}</li>
          ))}
        </ul>
        {errors.length > SHOWN && (
          <button type="button" className="mismatch-more" onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Show fewer' : `Show ${errors.length - SHOWN} more`}
          </button>
        )}
      </div>
    </StyledWrapper>
  );
};

export default ContractMismatch;
