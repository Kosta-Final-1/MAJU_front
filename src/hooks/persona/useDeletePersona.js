import { useRef, useState } from "react";
import { deletePersona, personaErrorMessage } from "../../api/persona/personaApi.js";
import { clearToneOf } from "../../utils/persona/toneSearch.js";

/** 페르소나를 지우고 onDeleted를 부른다. 실패하면 deleteError에 문구를 담는다. */
export default function useDeletePersona(onDeleted) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  // 두 번 눌러도 한 번만 지우도록 막는다.
  const deletingRef = useRef(false);

  const remove = async (personaId) => {
    if (deletingRef.current) return;
    deletingRef.current = true;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await deletePersona(personaId);
      clearToneOf(personaId);
      onDeleted();
    } catch (error) {
      setDeleteError(personaErrorMessage(error));
    } finally {
      deletingRef.current = false;
      setIsDeleting(false);
    }
  };
  const clearError = () => setDeleteError("");

  return { isDeleting, deleteError, remove, clearError };
}
