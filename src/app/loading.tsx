export default function Loading() {
  return (
    <div className="p-loading" role="status" aria-label="読み込み中">
      <div className="p-loading__spinner" aria-hidden="true">
        <span className="p-loading__ring" />
      </div>
      <p className="p-loading__text">LOADING...</p>
    </div>
  );
}
