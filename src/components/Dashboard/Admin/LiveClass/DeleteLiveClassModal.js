import React from "react";
import SmallModal from "../../../UI/Modal";
import Loading from "../../../UI/Loading";

const DeleteLiveClassModal = ({ deleteClass, isDeleting, onClose, onDelete }) => (
  <SmallModal
    centered
    isOpen={!!deleteClass}
    title="Delete Live Class"
    footer={
      <div className="d-flex gap-2">
        <button
          className="default__button"
          onClick={onClose}
          disabled={isDeleting}
        >
          Cancel
        </button>
        <button
          className="default__button"
          onClick={onDelete}
          disabled={!!deleteClass.preview.blocked || isDeleting}
        >
          Delete
        </button>
      </div>
    }
    onClose={onClose}
  >
    {isDeleting && (
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(255, 255, 255, 0.7)",
        }}
      >
        <Loading />
      </div>
    )}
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
