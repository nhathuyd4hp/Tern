import { useMemo, useRef } from 'react';
import { IconAlertTriangle, IconLock, IconPlayerPlay, IconPlayerTrackNext, IconPlus, IconTrash, IconX } from '@tabler/icons';
import Button from 'ui/Button';
import MethodBadge from 'ui/MethodBadge';
import Select from 'ui/Select';
import { freeVariableName, getBodyText, getRequestLabel, getResolvedUrl, getVariableNameProblem } from 'utils/flows';
import { getDefaultItemConditions, getItemKeys, getListOf, getResponseFields } from 'utils/flows/responseFields';
import TimeoutField from '../../TimeoutField';
import BranchSection from './BranchSection';
import CheckSection from './CheckSection';
import Conditions from './Conditions';
import PollSection from './PollSection';
import WebSocketSection from './WebSocketSection';
import ResponseView from './ResponseView';
import StatusSection from './StatusSection';
import StyledWrapper from './StyledWrapper';
import ValuePicker from './ValuePicker';
import VariableField from './VariableField';

// With a condition on the list the position in the expression is not used: the item is found by its field.
const shownExpression = ({ expression, where }) => (where ? expression.replace('[0]', '[]') : expression);

// The address a node shows: the url with the variables that have a value filled in (the method for a gRPC call, which has no url path).
const shownAddress = (request, environmentValues) => (request.type === 'grpc-request' ? getRequestLabel(request).path : getResolvedUrl(request, environmentValues));

const BODY_TITLES = { json: 'Body (JSON)', grpc: 'Message (gRPC)', ws: 'Message (WebSocket)' };

const shorten = (value) => {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return text.length > 60 ? `${text.slice(0, 60)}…` : text;
};

// A value left as the request has it is not stored, so the request can still change underneath.
const withOverride = (overrides, name, value, saved) => {
  const rest = Object.fromEntries(Object.entries(overrides).filter(([key]) => key !== name));
  return value === saved ? rest : { ...rest, [name]: value };
};

const InputRows = ({ title, entries, overrides, disabled, onChange, renderPicker, suggestions }) => {
  if (!entries.length) return null;
  return (
    <div className="panel-section">
      <div className="panel-subtitle">{title}</div>
      {entries.map((entry) => (
        <label className="input-row" key={entry.name}>
          <span className="input-name" title={entry.name}>{entry.name}</span>
          <VariableField
            aria-label={`${title} ${entry.name}`}
            value={entry.name in overrides ? overrides[entry.name] : entry.value || ''}
            disabled={disabled}
            suggestions={suggestions}
            onValueChange={(value) => onChange(entry.name, value, entry.value || '')}
          />
          {renderPicker(entry)}
        </label>
      ))}
    </div>
  );
};

// What a selected request of the flow sends, and which values it takes from the response.
const NodePanel = ({ width, flow, node, request, requests, upstream, environmentValues, results, result, disabled, onChange, onChangeMany, onRemove, onRunFrom, onRunOnly }) => {
  const bodyRef = useRef(null);
  const fields = useMemo(() => getResponseFields(request), [request]);
  const environmentNames = useMemo(() => environmentValues.map((entry) => entry.name), [environmentValues]);
  const { inputs, extractions } = node;

  const params = (request?.request?.params || []).filter((param) => param.type === 'query' || param.type === 'path');
  const headers = request?.request?.headers || [];
  const body = request?.request?.body;
  const savedBody = getBodyText(request);
  const isWebSocket = request?.type === 'ws-request';
  const isSocket = isWebSocket || request?.type === 'grpc-request';
  const connected = new Set(flow.edges.filter((edge) => edge.source === node.id).map((edge) => edge.sourceHandle));
  // what a condition on the response can read: its status, or a field the spec documents
  const conditionFields = useMemo(() => [{ value: 'res.status', label: 'status' }, ...fields.map((field) => ({ value: field.expression, label: field.label }))], [fields]);

  const setInputs = (next) => onChange({ ...node, inputs: { ...inputs, ...next } });
  const setExtractions = (next) => onChange({ ...node, extractions: next });
  const changeExtraction = (position, next) => setExtractions(extractions.map((extraction, i) => (i === position ? { ...extraction, ...next } : extraction)));

  // Uses a value of an earlier request here: that request is made to take the field as a variable (once), and the
  // variable is put where the user asked. Both nodes change in one go, as the flow is saved as a whole.
  const takeEarlierValue = ({ source, field }, apply) => {
    const existing = source.extractions.find((extraction) => extraction.expression === field.expression && !extraction.where);
    const name = existing ? existing.name : freeVariableName(flow, field.name, environmentNames);
    const nextSource = existing ? source : { ...source, extractions: [...source.extractions, { name, expression: field.expression }] };
    const nextNode = apply(`{{${name}}}`);
    onChangeMany([nextNode, nextSource]);
  };

  const pickerFor = (apply) => (
    <ValuePicker upstream={upstream} disabled={disabled} onPick={(choice) => takeEarlierValue(choice, apply)} />
  );

  const setEntry = (kind, entry, value) => ({ ...node, inputs: { ...inputs, [kind]: withOverride(inputs[kind], entry.name, value, entry.value || '') } });

  const insertIntoBody = (token) => {
    const current = inputs.body === null ? savedBody : inputs.body;
    const at = bodyRef.current?.selectionStart ?? current.length;
    const next = `${current.slice(0, at)}${token}${current.slice(at)}`;
    return { ...node, inputs: { ...inputs, body: next === savedBody ? null : next } };
  };

  // the values the earlier requests share, with the one they had in the last run
  const earlierValues = upstream.flatMap(({ node: source, request: sourceRequest }) => source.extractions
    .filter((extraction) => extraction.name)
    .map((extraction) => ({
      key: `${source.id}|${extraction.name}`,
      name: extraction.name,
      source: `${getRequestLabel(sourceRequest).method} ${getRequestLabel(sourceRequest).path}`,
      expression: shownExpression(extraction),
      value: results?.[source.id]?.extracted?.[extraction.name]
    })));
  // what {{ offers: the values of earlier requests, then the variables of the environments
  const suggestions = [...earlierValues, ...environmentValues];

  // a row is picked from the known fields while it is empty or holds one of them; a typed expression stays a text box
  const canPick = (extraction) => fields.length > 0 && (!extraction.expression || fields.some((field) => field.expression === extraction.expression));
  // The fields an item of the list has, when the value is inside a list: the item is then told by one of them.
  const listFieldsOf = ({ expression }) => {
    const list = getListOf(expression);
    return list === undefined ? [] : getItemKeys(fields, list);
  };
  const pickField = (position, expression) => {
    const field = fields.find((candidate) => candidate.expression === expression);
    if (!field) return;
    const current = extractions[position];
    changeExtraction(position, { expression, where: getDefaultItemConditions(fields, expression), name: current.name && fields.every((candidate) => candidate.name !== current.name) ? current.name : field.name });
  };

  return (
    <StyledWrapper data-testid="node-panel" style={{ flex: `0 1 ${width}px` }}>
      <div className="panel-head">
        {request ? <MethodBadge method={getRequestLabel(request).method} /> : null}
        <span className="panel-request" title={request ? `${request.request?.url}\n${node.requestPath}` : node.requestPath}>{request ? shownAddress(request, environmentValues) : node.requestPath}</span>
        <Button size="xs" variant="ghost" color="danger" disabled={disabled} icon={<IconTrash size={14} />} onClick={onRemove} title="Remove request" />
      </div>

      <div className="panel-run">
        <Button size="sm" variant="outline" disabled={disabled || !request} icon={<IconPlayerPlay size={14} />} onClick={onRunFrom} title="Run the flow from this request, with the values of the last run" data-testid="run-from-here">
          Run from here
        </Button>
        <Button size="sm" variant="outline" color="secondary" disabled={disabled || !request} icon={<IconPlayerTrackNext size={14} />} onClick={onRunOnly} title="Run only this request" data-testid="run-only-this">
          Only this
        </Button>
      </div>

      {!request && (
        <div className="panel-missing" role="alert" data-testid="missing-request">
          <div className="missing-title"><IconAlertTriangle size={14} /> This request is no longer in the application.</div>
          <Select
            data={requests.map((entry) => ({ value: entry.requestPath, label: entry.requestPath }))}
            value=""
            onChange={(requestPath) => onChange({ ...node, requestPath })}
            placeholder="Use another request"
            searchable
            nothingFoundMessage="No request matches"
            disabled={disabled}
            aria-label="Use another request"
          />
        </div>
      )}

      <p className="panel-hint">
        Fill the input of this request. The braces button puts in a value taken from an earlier request; you can also type <code>{'{{name}}'}</code>.
      </p>

      <div className="timeout-row">
        <span className="input-name" title={isWebSocket ? 'How long to wait for a message before leaving through TIMEOUT' : undefined}>{isWebSocket ? 'Wait (s)' : 'Timeout (s)'}</span>
        <TimeoutField label={isWebSocket ? 'Seconds to wait for a message' : 'Timeout of the request in seconds'} value={node.timeout} placeholder={isWebSocket ? '10' : 'the flow\'s'} disabled={disabled} onChange={(timeout) => onChange({ ...node, timeout })} />
      </div>

      <InputRows
        title="Params"
        entries={params}
        overrides={inputs.params}
        disabled={disabled}
        onChange={(name, value, saved) => setInputs({ params: withOverride(inputs.params, name, value, saved) })}
        renderPicker={(entry) => pickerFor((token) => setEntry('params', entry, token))}
        suggestions={suggestions}
      />
      <InputRows
        title="Headers"
        entries={headers}
        overrides={inputs.headers}
        disabled={disabled}
        onChange={(name, value, saved) => setInputs({ headers: withOverride(inputs.headers, name, value, saved) })}
        renderPicker={(entry) => pickerFor((token) => setEntry('headers', entry, token))}
        suggestions={suggestions}
      />
      {isWebSocket && (
        <WebSocketSection node={node} suggestions={suggestions} disabled={disabled} onChange={onChange} />
      )}
      {savedBody !== null && !isWebSocket && (
        <div className="panel-section">
          <div className="panel-subtitle-row">
            <div className="panel-subtitle">{BODY_TITLES[body.mode]}</div>
            {pickerFor(insertIntoBody)}
          </div>
          <VariableField
            multiline
            inputRef={bodyRef}
            aria-label="Body"
            className="body-input"
            rows={8}
            value={inputs.body === null ? savedBody : inputs.body}
            disabled={disabled}
            suggestions={suggestions}
            onValueChange={(text) => setInputs({ body: text === savedBody ? null : text })}
          />
        </div>
      )}

      {(result?.error || result?.response) && (
        <div className="panel-section">
          <div className="panel-subtitle">Response</div>
          {result.error && <div className="panel-error">{result.error}</div>}
          {result.response && <ResponseView response={result.response} />}
        </div>
      )}

      <StatusSection node={node} request={request} connected={connected} disabled={disabled} onChange={onChange} />
      <BranchSection node={node} fields={conditionFields} suggestions={suggestions} connected={connected} disabled={disabled} onChange={onChange} />
      <CheckSection node={node} result={result} fields={conditionFields} suggestions={suggestions} disabled={disabled} onChange={onChange} />
      {!isSocket && <PollSection node={node} result={result} fields={conditionFields} suggestions={suggestions} disabled={disabled} onChange={onChange} />}

      <div className="panel-section">
        <div className="panel-subtitle">Share values of this response</div>
        <p className="panel-hint">Later requests can use them as <code>{'{{name}}'}</code>. Values of earlier requests are listed too, read only.</p>
        <div className="share-table" data-testid="share-table">
          <div className="share-row share-head">
            <span>Name</span>
            <span>Value</span>
            <span>From</span>
          </div>
          {earlierValues.map((entry) => (
            <div className="share-row readonly" key={entry.key} data-testid="earlier-value-row">
              <span className="share-name"><IconLock size={12} /> <code>{'{{' + entry.name + '}}'}</code></span>
              <span className="share-value" title={entry.value !== undefined ? String(entry.value) : entry.expression}>
                {entry.value !== undefined ? shorten(entry.value) : entry.expression}
              </span>
              <span className="share-from" title={entry.source}>{entry.source}</span>
            </div>
          ))}
          {extractions.map((extraction, position) => {
            const nameProblem = getVariableNameProblem(flow, node.id, position, extraction.name, environmentNames);
            return (
              <div key={position}>
                <div className="share-row">
                  <input
                    className={`extraction-name ${nameProblem ? 'invalid' : ''}`}
                    aria-invalid={Boolean(nameProblem)}
                    aria-label="Variable name"
                    placeholder="Variable name"
                    value={extraction.name}
                    disabled={disabled}
                    onChange={(event) => changeExtraction(position, { name: event.target.value })}
                  />
                  {canPick(extraction) ? (
                    <div className="extraction-picker">
                      <Select
                        data={fields
                          .filter((field) => field.expression === extraction.expression || !extractions.some((other) => other.expression === field.expression))
                          .map((field) => ({ value: field.expression, label: field.expression === extraction.expression ? shownExpression(extraction) : field.label }))}
                        value={extraction.expression}
                        onChange={(expression) => pickField(position, expression)}
                        placeholder="Pick a value from the response"
                        searchable
                        nothingFoundMessage="No field matches"
                        disabled={disabled}
                        aria-label="Value from the response"
                      />
                    </div>
                  ) : (
                    <input
                      className="extraction-expression"
                      aria-label="Expression on the response"
                      placeholder="res.body.field"
                      value={extraction.expression}
                      disabled={disabled}
                      onChange={(event) => changeExtraction(position, { expression: event.target.value })}
                    />
                  )}
                  <span className="share-from own">
                    This request
                    <Button size="xs" variant="ghost" color="secondary" disabled={disabled} icon={<IconX size={14} />} onClick={() => setExtractions(extractions.filter((_, i) => i !== position))} title="Remove value" />
                  </span>
                </div>
                {listFieldsOf(extraction).length > 0 && (
                  <Conditions
                    conditions={extraction.where || []}
                    fields={listFieldsOf(extraction).map((key) => ({ value: key, label: key }))}
                    suggestions={suggestions}
                    disabled={disabled}
                    onChange={(where) => changeExtraction(position, { where })}
                  />
                )}
                {result?.extracted && extraction.name in result.extracted && (
                  <div className="share-last" title={String(result.extracted[extraction.name])}>last run: {shorten(result.extracted[extraction.name])}</div>
                )}
                {nameProblem && <div className="extraction-error" role="alert">{nameProblem}</div>}
              </div>
            );
          })}
        </div>
        <Button size="xs" variant="ghost" disabled={disabled} icon={<IconPlus size={14} />} onClick={() => setExtractions([...extractions, { name: '', expression: '' }])}>
          Take a value from the response
        </Button>
      </div>
    </StyledWrapper>
  );
};

export default NodePanel;
