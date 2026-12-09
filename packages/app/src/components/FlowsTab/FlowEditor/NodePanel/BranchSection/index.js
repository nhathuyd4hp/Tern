import { IconPlus, IconTrash } from '@tabler/icons';
import Button from 'ui/Button';
import { getBranchLabel, newBranch } from 'utils/flows';
import Conditions from '../Conditions';
import StyledWrapper from './StyledWrapper';

// Exits taken by what the response holds rather than by its status: the first branch whose conditions all hold and that is
// connected wins; when none does, the status picks the way.
const BranchSection = ({ node, fields, suggestions, connected, disabled, onChange }) => {
  const branches = node.branches || [];
  const setBranches = (next) => onChange({ ...node, branches: next });

  return (
    <StyledWrapper className="panel-section" data-testid="node-branches">
      <div className="panel-subtitle">Branch on response</div>
      <p className="panel-hint">Each branch is an exit of this request on the canvas. The first one whose conditions hold, and that is connected, is taken before the status.</p>
      {branches.map((branch, position) => (
        <div className="branch" key={branch.id} data-testid="branch">
          <div className="branch-head">
            <span className="branch-name">{position + 1}. {getBranchLabel(branch)}</span>
            <Button
              size="xs"
              variant="ghost"
              color="danger"
              disabled={disabled || connected.has(branch.id)}
              icon={<IconTrash size={14} />}
              onClick={() => setBranches(branches.filter((existing) => existing.id !== branch.id))}
              title={connected.has(branch.id) ? 'Disconnect it on the canvas first' : 'Remove branch'}
              aria-label="Remove branch"
            />
          </div>
          <Conditions
            title="When"
            testId="branch-conditions"
            conditions={branch.conditions}
            fields={fields}
            typedField="res.body."
            suggestions={suggestions}
            disabled={disabled}
            onChange={(conditions) => setBranches(branches.map((existing) => (existing.id === branch.id ? { ...existing, conditions } : existing)))}
          />
        </div>
      ))}
      <Button size="xs" variant="ghost" disabled={disabled} icon={<IconPlus size={14} />} onClick={() => setBranches([...branches, newBranch(fields[0]?.value)])}>
        Add branch
      </Button>
    </StyledWrapper>
  );
};

export default BranchSection;
