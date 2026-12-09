import styled from 'styled-components';

const StyledWrapper = styled.div`
  margin-bottom: 0.75rem;
  border: 1px solid ${(props) => props.theme.input.border};
  border-radius: ${(props) => props.theme.border.radius.md};
  font-size: ${(props) => props.theme.font.size.sm};

  .report-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.25rem 0.25rem 0.25rem 0.75rem;
    border-bottom: 1px solid ${(props) => props.theme.input.border};
  }

  .report-title {
    font-weight: 600;
  }

  .report-scroll {
    max-height: 200px;
    overflow: auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
  }

  th {
    position: sticky;
    top: 0;
    padding: 0.25rem 0.75rem;
    background: ${(props) => props.theme.background.mantle};
    color: ${(props) => props.theme.colors.text.muted};
    font-weight: 500;
    text-align: left;
  }

  td {
    padding: 0.25rem 0.75rem;
    vertical-align: top;
    word-break: break-word;
  }

  td:first-child,
  th:first-child {
    width: 1.5rem;
    padding-right: 0;
  }

  tr.selectable {
    cursor: pointer;

    &:hover,
    &:focus-visible {
      background: ${(props) => props.theme.background.mantle};
      outline: none;
    }
  }

  tr.selected {
    background: ${(props) => props.theme.background.mantle};
  }

  .report-details td {
    padding-top: 0;
    font-family: monospace;
    color: ${(props) => props.theme.colors.text.muted};
  }

  .report-dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${(props) => props.theme.colors.text.muted};

    &.passed { background: ${(props) => props.theme.colors.text.green}; }
    &.failed { background: ${(props) => props.theme.colors.text.danger}; }
  }

  .report-muted {
    color: ${(props) => props.theme.colors.text.muted};
  }

  .report-error {
    color: ${(props) => props.theme.colors.text.danger};
  }

  .report-change {
    display: block;
  }
`;

export default StyledWrapper;
