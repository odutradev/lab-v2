import { useState } from "react";

import Modal from "@components/modal";

import useIntegrationsPage from "../../hook";

export const RevokeKeyModal = () => {
  const { keyToRevoke, closeRevokeKey, handleRevokeKey } = useIntegrationsPage();
  const [isRevoking, setIsRevoking] = useState(false);

  const handleConfirm = async () => {
    setIsRevoking(true);
    await handleRevokeKey();
    setIsRevoking(false);
  };

  return (
    <Modal
      opened={keyToRevoke !== null}
      onClose={() => !isRevoking && closeRevokeKey()}
      type="confirm"
      variant="danger"
      title="Revogar chave"
      description={`A IA que usa "${keyToRevoke?.name}" perde o acesso na hora. Não dá para desfazer; para só suspender, pause a chave.`}
      confirmText="Revogar"
      onConfirm={handleConfirm}
      isConfirmLoading={isRevoking}
    />
  );
};

export default RevokeKeyModal;
