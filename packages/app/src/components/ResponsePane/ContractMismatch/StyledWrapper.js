import styled from 'styled-components';

const StyledWrapper = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: flex-start;
  gap: 0.5rem;
  max-height: 12rem;
  padding: 0.75rem;
  overflow-y: auto;
  background-color: ${(props) => props.theme.background.base};
  border: 1px solid ${(props) => props.theme.colors.text.warning};
  border-radius: ${(props) => props.theme.border.radius.base};

  .warning-icon {
    flex-shrink: 0;
    margin-top: 0.125rem;
    color: ${(props) => props.theme.colors.text.warning};
  }

  .mismatch-message {
    flex: 1;
    min-width: 0;
    line-height: 1.25rem;
    color: ${(props) => props.theme.text};
  }

  .mismatch-list {
    margin: 0.25rem 0 0;
    padding-left: 1rem;
    overflow-wrap: anywhere;
  }

  code {
    font-family: monospace;
    font-size: 0.85em;
  }

  .mismatch-more {
    margin-top: 0.25rem;
    padding: 0;
    border: none;
    background: none;
    font: inherit;
    color: ${(props) => props.theme.textLink};
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }
`;

export default StyledWrapper;
