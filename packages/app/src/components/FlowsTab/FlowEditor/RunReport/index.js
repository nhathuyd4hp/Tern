import { IconX } from '@tabler/icons';
import Button from 'ui/Button';
import StyledWrapper from './StyledWrapper';

// A table of what runs did: the requests of a run, the rows of a data file, or two runs side by side.
// rows: [{ key, status: 'passed' | 'failed' | 'stopped' | 'running', cells: [node], details?: node, selected?, onSelect? }]
const RunReport = ({ title, columns, rows, onClose, testId }) => {
  const choose = (row) => (event) => {
    if (event.type === 'click' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      row.onSelect();
    }
  };

  return (
    <StyledWrapper data-testid={testId}>
      <div className="report-head">
        <span className="report-title">{title}</span>
        {onClose && <Button size="xs" variant="ghost" color="secondary" icon={<IconX size={14} />} onClick={onClose} title="Close" aria-label="Close" />}
      </div>
      <div className="report-scroll">
        <table>
          <thead>
            <tr>
              <th aria-label="Status" />
              {columns.map((column) => <th key={column}>{column}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => [
              <tr
                key={row.key}
                className={`${row.selected ? 'selected' : ''} ${row.onSelect ? 'selectable' : ''}`}
                tabIndex={row.onSelect ? 0 : undefined}
                onClick={row.onSelect ? choose(row) : undefined}
                onKeyDown={row.onSelect ? choose(row) : undefined}
                data-testid="report-row"
              >
                <td><span className={`report-dot ${row.status}`} title={row.status} /></td>
                {row.cells.map((cell, index) => <td key={index}>{cell}</td>)}
              </tr>,
              row.details ? (
                <tr key={`${row.key}-details`} className="report-details">
                  <td />
                  <td colSpan={columns.length}>{row.details}</td>
                </tr>
              ) : null
            ])}
          </tbody>
        </table>
      </div>
    </StyledWrapper>
  );
};

export default RunReport;
