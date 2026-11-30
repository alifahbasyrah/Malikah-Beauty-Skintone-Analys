const skinTypes = ["Kering", "Berminyak", "Normal", "Combination"];

export default function SkinQuiz({
  value,
  onChange,
  preferences,
  onPreferenceChange,
}) {
  return (
    <section className="skin-quiz" aria-labelledby="skin-quiz-title">
      <fieldset>
        <legend id="skin-quiz-title">Jenis kulit (pilihanmu)</legend>
        <div className="skin-quiz-options">
          {skinTypes.map((skinType) => (
            <label
              className={`skin-quiz-option ${value === skinType ? "selected" : ""}`}
              key={skinType}
            >
              <input
                type="radio"
                name="skinType"
                value={skinType}
                checked={value === skinType}
                onChange={() => onChange(skinType)}
              />
              <span>{skinType}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="skin-quiz-help">
        Pilihan ini dipakai untuk rekomendasi produk; AI tidak menilai jenis kulit.
      </p>

      <details className="skin-quiz-preferences">
        <summary>Pertanyaan tambahan (opsional)</summary>
        <p className="skin-quiz-help">
          AI hanya menganalisis tone. Jenis kulit, coverage (daya tutup), dan keadaan
          bibir adalah jawaban pengguna, bukan hasil deteksi AI.
        </p>
        <div className="preference-groups">
          <fieldset className="preference-group">
            <legend>Cushion</legend>
            <label className="preference-field">
              <span>Seberapa banyak daya tutup yang kamu inginkan?</span>
              <select
                value={preferences.cushion.coverage}
                onChange={(event) =>
                  onPreferenceChange("cushion", "coverage", event.target.value)
                }
              >
                <option value="">Tidak ada pilihan</option>
                <option value="light">Ringan: warna kulit masih terlihat</option>
                <option value="medium">Sedang: menutupi sebagian noda</option>
                <option value="full">Tinggi: menutupi lebih banyak noda</option>
              </select>
            </label>
            <p className="skin-quiz-help">
              Coverage berarti daya tutup makeup, bukan SPF. Jika dipilih, rekomendasi
              cushion akan memprioritaskan produk dengan data coverage yang sesuai.
              Tetap uji shade di area rahang karena hasil akhir bisa berbeda.
            </p>
          </fieldset>

          <fieldset className="preference-group">
            <legend>Produk bibir</legend>
            <label className="preference-field">
              <span>Bagaimana keadaan bibirmu?</span>
              <select
                value={preferences.lip.condition}
                onChange={(event) =>
                  onPreferenceChange("lip", "condition", event.target.value)
                }
              >
                <option value="">Belum memilih</option>
                <option value="normal">Normal / tidak kering</option>
                <option value="dry">Kering</option>
                <option value="dry_cracked">Kering dan pecah-pecah</option>
              </select>
            </label>
            <p className="skin-quiz-help">
              Untuk bibir kering, rekomendasi sementara memprioritaskan finish
              non-matte. Ini perkiraan berdasarkan finish, bukan data formula
              masing-masing produk.
            </p>
          </fieldset>
        </div>
      </details>
    </section>
  );
}
