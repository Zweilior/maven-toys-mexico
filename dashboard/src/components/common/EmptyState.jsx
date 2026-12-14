export default function EmptyState({
  title = 'Tidak ada data untuk kombinasi filter ini',
  description = 'Ubah pilihan filter di atas atau kembalikan ke pengaturan awal untuk menampilkan seluruh data Maven Toys Mexico.',
  onReset,
}) {
  return (
    <div className="empty-state" role="status">
      <div className="empty-state-icon" aria-hidden="true">
        ∅
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {onReset && (
        <button type="button" className="btn-reset has-active" onClick={onReset}>
          Reset Filter
        </button>
      )}
    </div>
  );
}
