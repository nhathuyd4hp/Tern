import styled from 'styled-components';

const StyledWrapper = styled.div`
  .branch {
    margin-bottom: 0.5rem;
    border: 1px solid ${(props) => props.theme.input.border};
    border-radius: ${(props) => props.theme.border.radius.sm};
  }

  .branch-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.25rem 0.25rem 0 0.5rem;
  }

  .branch-name {
    overflow: hidden;
    font-family: monospace;
    font-size: ${(props) => props.theme.font.size.sm};
    white-space: nowrap;
    text-overflow: ellipsis;
  }
`;

export default StyledWrapper;
