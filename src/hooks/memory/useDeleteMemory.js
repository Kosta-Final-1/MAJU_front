import { useRef, useState } from "react";
import { deleteMemory, memoryErrorMessage } from "../../api/memory/memoryApi.js";

/** 기억일을 지우고 onDeleted를 부른다. 실패하면 deleteError에 문구를 담는다. */
export default function useDeleteMemory(onDeleted) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  // 두 번 눌러도 한 번만 지우도록 막는다.
  const deletingRef = useRef(false);

  const remove = async (memoryId) => {
    if (deletingRef.current) return;
    deletingRef.current = true;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await deleteMemory(memoryId);
      onDeleted();
    } catch (error) {
      setDeleteError(memoryErrorMessage(error));
    } finally {
      deletingRef.current = false;
      setIsDeleting(false);
    }
  };
  const clearError = () => setDeleteError("");

  return { isDeleting, deleteError, remove, clearError };
}
