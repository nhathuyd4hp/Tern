import React from 'react';
import classnames from 'classnames';
import ContractMismatch from '../ContractMismatch';
import ResponseErrorsCard from '../ResponseErrorsCard';
import UnresolvedVariablesInfo from '../UnresolvedVariablesInfo';
import StyledWrapper from './StyledWrapper';

const ResponseAlertsSection = ({ item, collection, responsePaneErrors }) => {
  const { errors, isCardClosed, closeCard, isCardFullPane, toggleCardFullPane } = responsePaneErrors;
  const showsErrorsCard = errors.length > 0 && !isCardClosed;
  const showsUnresolvedVariables = !isCardFullPane && item.unresolvedVariables?.length > 0;
  const contract = item.response?.contract;
  const showsContractMismatch = !isCardFullPane && contract?.errors?.length > 0;

  if (!showsErrorsCard && !showsUnresolvedVariables && !showsContractMismatch) return null;

  return (
    <StyledWrapper className={classnames({ 'full-pane': isCardFullPane })}>
      {showsErrorsCard && (
        <ResponseErrorsCard
          key={`${item.uid}-${item.requestUid}`}
          errors={errors}
          item={item}
          collection={collection}
          isCardFullPane={isCardFullPane}
          onToggleCardFullPane={toggleCardFullPane}
          onClose={closeCard}
        />
      )}
      {showsUnresolvedVariables && <UnresolvedVariablesInfo item={item} collection={collection} />}
      {showsContractMismatch && <ContractMismatch key={item.requestUid} contract={contract} />}
    </StyledWrapper>
  );
};

export default ResponseAlertsSection;
