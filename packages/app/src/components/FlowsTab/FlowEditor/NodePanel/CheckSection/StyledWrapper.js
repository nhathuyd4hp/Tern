import styled from 'styled-components';

const StyledWrapper = styled.div`
  .check-results {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    margin: 0.5rem 0 0;
    padding: 0;
    list-style: none;
    font-family: monospace;
    font-size: ${(props) => props.theme.font.size.sm};

    li {
      display: flex;
      align-items: center;
      gap: 0.375rem;
    }

    .passed {
      color: ${(props) => props.theme.colors.text.green};
    }

    .failed {
      color: ${(props) => props.theme.colors.text.danger};
    }

    .check-found {
      color: ${(props) => props.theme.colors.text.muted};
    }
  }
`;

export default StyledWrapper;
