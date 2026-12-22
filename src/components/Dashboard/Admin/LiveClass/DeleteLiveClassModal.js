import React from "react";
import SmallModal from "../../../UI/Modal";

const DeleteLiveClassModal = ({ deleteClass, onClose, onDelete }) => (
  <SmallModal
    centered
    isOpen={!!deleteClass}
    title="Delete Live Class"
    footer={
      <div className="d-flex gap-2">
        <button className="default__button" onClick={onClose}>
          Cancel
        </button>
        <button
          className="default__button"
          onClick={onDelete}
          disabled={!!deleteClass.preview.blocked}
        >
          Delete
        </button>
      </div>
    }
    onClose={onClose}
  >
    {deleteClass.preview.blocked ? (
      <p className="text-danger mb-0">{deleteClass.preview.blocked}</p>
    ) : (
      <>
        Are you sure you want to delete "{deleteClass.meeting_title}"?
        {deleteClass.preview.items.length > 0 && (
          <>
            <p className="mt-3 mb-1">Table records that will be deleted:</p>
            {deleteClass.preview.items.map((item) => (
              <div key={item.name}>
                {item.name}: <strong>{item.count}</strong>
              </div>
            ))}
          </>
        )}
      </>
    )}
  </SmallModal>
);

export default DeleteLiveClassModal;
