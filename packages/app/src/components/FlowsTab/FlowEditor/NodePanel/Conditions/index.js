import { IconPlus, IconX } from '@tabler/icons';
import Button from 'ui/Button';
import Select from 'ui/Select';
import { WHERE_OPERATORS } from 'utils/flows';
import VariableField from '../VariableField';
import StyledWrapper from './StyledWrapper';

// A list of conditions { field, op?, value }. `fields` ([{ value, label }]) are the fields to pick from; with none known, or once
// a field was typed that is not among them, the field is a text box. `typedField` (the text a typed field starts with) offers
// to type one instead of picking it. `required` keeps at least one condition. `onChange(conditions)` gets the whole list.
const TYPE_FIELD = '\u0000type';

const Conditions = ({ title = 'Conditions', fields, typedField, suggestions, disabled, required = true, testId = 'share-where', onChange, conditions }) => {
  const change = (position, next) => onChange(conditions.map((condition, i) => (i === position ? { ...condition, ...next } : condition)));
  const add = () => onChange([...conditions, { field: (fields.find((field) => !conditions.some((condition) => condition.field === field.value)) || fields[0])?.value || '', value: '' }]);
  const canPick = (condition) => fields.length > 0 && (!condition.field || fields.some((field) => field.value === condition.field));

  return (
    <StyledWrapper data-testid={testId}>
      {title && <span className="conditions-title">{title}</span>}
      {conditions.map((condition, position) => (
        <div key={position} className="condition">
          <div className="condition-row" data-testid="condition-row">
            {canPick(condition) ? (
              <Select
                data={typedField ? [...fields, { value: TYPE_FIELD, label: 'Type a field…' }] : fields}
                value={condition.field}
                onChange={(field) => change(position, { field: field === TYPE_FIELD ? typedField : field })}
                searchable
                disabled={disabled}
                aria-label="Field"
              />
            ) : (
              <input
                className="condition-field"
                aria-label="Field"
                placeholder="res.body.field"
                value={condition.field}
                disabled={disabled}
                onChange={(event) => change(position, { field: event.target.value })}
              />
            )}
            <Select
              data={Object.entries(WHERE_OPERATORS).map(([value, label]) => ({ value, label }))}
              value={condition.op || 'equals'}
              onChange={(op) => change(position, { op })}
              disabled={disabled}
              aria-label="How the field is compared"
            />
            <VariableField
              aria-label="Value of the field"
              placeholder="value or {{variable}}"
              value={condition.value}
              disabled={disabled}
              suggestions={suggestions}
              onValueChange={(value) => change(position, { value })}
            />
            <Button
              size="xs"
              variant="ghost"
              color="secondary"
              disabled={disabled || (required && conditions.length === 1)}
              icon={<IconX size={14} />}
              onClick={() => onChange(conditions.filter((_, i) => i !== position))}
              title="Remove condition"
            />
          </div>
          {!condition.field && <div className="condition-error" role="alert">Enter the field to compare</div>}
          {condition.field && !condition.value && <div className="condition-error" role="alert">Enter a value for {condition.field}</div>}
        </div>
      ))}
      <Button size="xs" variant="ghost" disabled={disabled} icon={<IconPlus size={14} />} onClick={add}>
        Add condition
      </Button>
    </StyledWrapper>
  );
};

export default Conditions;
