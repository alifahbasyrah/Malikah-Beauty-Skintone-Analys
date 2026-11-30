import { useState, useEffect } from "react";
import "./App.css";
import logoImage from "./assets/logo.png";
import dashboardImage from "./assets/fotodashboard.png";
import katalogProduk from "./katalog_produk.json";
import CameraScanner from "./components/CameraScanner";
import HistoryList from "./components/HistoryList";
import SkinQuiz from "./components/SkinQuiz";
import { supabase } from "./utils/supabaseClient";
import * as ort from "onnxruntime-web/wasm";

const navItems = [
  { id: "dashboard", icon: "⌂", label: "Dashboard" },
  { id: "scan", icon: "◎", label: "Face Scan" },
  { id: "history", icon: "▤", label: "Riwayat Analisis" },
];

const skinTypeKeywords = {
  Kering: ["dry"],
  Berminyak: ["oily"],
  Normal: ["normal"],
  Combination: ["combination"],
};

const SKIN_TONE_CLASSES = ["brown", "dark", "light", "medium", "pale", "tan"];

const MAPPING_SKINTONE = {
  pale: "Fair",
  light: "Light",
  tan: "Light to Medium",
  medium: "Medium",
  brown: "Medium to Deep",
  dark: "Medium to Deep",
};

const MODEL_INPUT_SIZE = 224;
const IMAGENET_MEAN = [0.485, 0.456, 0.406];
const IMAGENET_STD = [0.229, 0.224, 0.225];
const UNCERTAIN_CONFIDENCE_THRESHOLD = 0.6;
const UNCERTAIN_MARGIN_THRESHOLD = 0.12;

const COVERAGE_LABELS = {
  light: "Ringan",
  medium: "Sedang",
  full: "Tinggi",
};

const matchesText = (value, target) => {
  if (!value || !target) return false;
  const escapedTarget = target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escapedTarget}\\b`, "i").test(value);
};

const selectOneProductPerFinish = (products, preferredProducts = null) => {
  const finishes = [...new Set(
    products.map((product) => product.finish_look).filter(Boolean)
  )];

  return finishes.map((finish) => {
    const finishProducts = products.filter(
      (product) => product.finish_look === finish
    );
    const preferredForFinish = preferredProducts
      ? preferredProducts.filter((product) => product.finish_look === finish)
      : [];

    return {
      finish,
      product: (preferredForFinish.length > 0
        ? preferredForFinish
        : finishProducts)[0],
      matchesSkinType: preferredProducts
        ? preferredForFinish.length > 0
        : undefined,
      candidateCount: preferredForFinish.length || finishProducts.length,
    };
  });
};

const softmax = (logits) => {
  if (!logits.length || logits.some((logit) => !Number.isFinite(logit))) {
    throw new Error(
      "Model ONNX menghasilkan NaN/Infinity. Pastikan file ONNX dan bobot eksternalnya merupakan pasangan yang valid."
    );
  }

  const maxLogit = Math.max(...logits);
  const exponentials = logits.map((logit) => Math.exp(logit - maxLogit));
  const total = exponentials.reduce((sum, value) => sum + value, 0);

  if (!Number.isFinite(total) || total === 0) {
    throw new Error("Output model tidak menghasilkan probabilitas yang valid.");
  }

  return exponentials.map((value) => value / total);
};

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [skinType, setSkinType] = useState("");
  const [productPreferences, setProductPreferences] = useState({
    cushion: { coverage: "" },
    lip: { condition: "" },
  });
  const [modelSession, setModelSession] = useState(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [modelLoadAttempt, setModelLoadAttempt] = useState(0);
  const [modelError, setModelError] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analysisError, setAnalysisError] = useState("");
  const [capturedImage, setCapturedImage] = useState(null);

  const candidateTones = analysisResult?.candidateTones?.length
    ? analysisResult.candidateTones
    : analysisResult
      ? [
          {
            tone: analysisResult.tone,
            confidence: analysisResult.confidence,
            mappedTone: MAPPING_SKINTONE[analysisResult.tone] || "",
          },
        ]
      : [];

  const getRecommendationsForTone = (toneCandidate) => {
    const candidateMappedTone =
      toneCandidate?.mappedTone || MAPPING_SKINTONE[toneCandidate?.tone] || "";
    const cushionProducts = katalogProduk.filter(
      (product) => product.category?.toLowerCase() === "cushion"
    );
    const toneMatchedProducts = cushionProducts.filter((product) =>
      matchesText(product.skintone_category, candidateMappedTone)
    );
    const isUsingCushionToneFallback = toneMatchedProducts.length === 0;
    const cushionToneCandidates = isUsingCushionToneFallback
      ? cushionProducts
      : toneMatchedProducts;

    const selectedCoverage = productPreferences.cushion.coverage;
    const coverageMatchedProducts = selectedCoverage
      ? cushionToneCandidates.filter(
          (product) => product.coverage === selectedCoverage
        )
      : [];
    const isUsingCoverageFallback =
      Boolean(selectedCoverage) && coverageMatchedProducts.length === 0;
    const cushionCoverageCandidates = isUsingCoverageFallback
      ? cushionToneCandidates
      : selectedCoverage
        ? coverageMatchedProducts
        : cushionToneCandidates;

    const skinTypeMatchedProducts = cushionCoverageCandidates.filter((product) => {
      const keywords = skinTypeKeywords[skinType] || [];
      return keywords.some((keyword) =>
        matchesText(product.skin_type_recommendation, keyword)
      );
    });
    const cushionFinishRecommendations = selectOneProductPerFinish(
      cushionCoverageCandidates,
      skinTypeMatchedProducts
    );

    const lipProducts = katalogProduk.filter(
      (product) => product.category?.toLowerCase() === "lip"
    );
    const toneMatchedLipProducts = lipProducts.filter((product) =>
      matchesText(product.skintone_category, candidateMappedTone)
    );
    const isUsingLipToneFallback = toneMatchedLipProducts.length === 0;
    const lipToneCandidates = isUsingLipToneFallback
      ? lipProducts
      : toneMatchedLipProducts;
    const lipFinishRecommendations = selectOneProductPerFinish(lipToneCandidates);
    const hasNonMatteLipFinish = lipToneCandidates.some(
      (product) =>
        product.finish_look && !matchesText(product.finish_look, "matte")
    );
    const cushionUnclassifiedFinishCount = cushionCoverageCandidates.filter(
      (product) => !product.finish_look
    ).length;
    const lipUnclassifiedFinishCount = lipToneCandidates.filter(
      (product) => !product.finish_look
    ).length;

    const cushionCriteria = [
      isUsingCushionToneFallback
        ? `kategori tone ${candidateMappedTone || "belum dipetakan"} belum ada di katalog`
        : `tone ${toneCandidate?.tone} (${candidateMappedTone})`,
      `jenis kulit pilihan: ${skinType}`,
      ...(selectedCoverage
        ? [
            `coverage pilihan: ${COVERAGE_LABELS[selectedCoverage] || selectedCoverage}`,
          ]
        : []),
    ];

    return {
      tone: toneCandidate?.tone,
      mappedTone: candidateMappedTone,
      isUsingCushionToneFallback,
      isUsingCoverageFallback,
      selectedCoverage,
      cushionCriteria,
      cushionFinishRecommendations,
      cushionUnclassifiedFinishCount,
      isUsingLipToneFallback,
      lipFinishRecommendations,
      hasNonMatteLipFinish,
      lipUnclassifiedFinishCount,
    };
  };

  const recommendationGroups = analysisResult
    ? candidateTones.map((candidate) => getRecommendationsForTone(candidate))
    : [];

  const primaryRecommendation = recommendationGroups[0] || null;
  const mappedTone = primaryRecommendation?.mappedTone || "";

  const isDryLipCondition = ["dry", "dry_cracked"].includes(
    productPreferences.lip.condition
  );
  const lipConditionLabels = {
    normal: "bibir normal / tidak kering",
    dry: "bibir kering",
    dry_cracked: "bibir kering dan pecah-pecah",
  };

  const updateProductPreference = (category, field, value) => {
    setProductPreferences((current) => ({
      ...current,
      [category]: {
        ...current[category],
        [field]: value,
      },
    }));
  };

  const renderRecommendedProducts = (products, emptyMessage) =>
    products.length > 0 ? (
      <div className="recommended-product-grid">
        {products.map((product, index) => (
          <article
            className="recommended-product-card"
            key={`${product.brand}-${product.product_name}-${product.shade_code_name}-${index}`}
          >
            <p className="recommended-product-brand">
              {product.brand || "Brand tidak diketahui"}
            </p>
            <h4>{product.product_name || "Produk tanpa nama"}</h4>
            <p>
              Shade:{" "}
              <strong>
                {product.shade_code_name || product.shade_number || "-"}
              </strong>
            </p>
          </article>
        ))}
      </div>
    ) : (
      <p className="recommended-products-empty">{emptyMessage}</p>
    );

  const renderFinishRecommendations = (
    recommendations,
    emptyMessage,
    { prioritizeNonMatte = false } = {}
  ) =>
    recommendations.length > 0 ? (
      <div className="finish-recommendation-grid">
        {recommendations
          .slice()
          .sort((left, right) => {
            if (!prioritizeNonMatte) return 0;
            const leftIsMatte = matchesText(left.finish, "matte");
            const rightIsMatte = matchesText(right.finish, "matte");
            return Number(leftIsMatte) - Number(rightIsMatte);
          })
          .map((recommendation) => (
          <section className="finish-recommendation" key={recommendation.finish}>
            <h4>{recommendation.finish}</h4>
            {prioritizeNonMatte &&
              !matchesText(recommendation.finish, "matte") && (
                <p className="recommendation-data-note">
                  Diprioritaskan sementara untuk bibir kering berdasarkan finish,
                  bukan formula terverifikasi.
                </p>
              )}
            {prioritizeNonMatte &&
              matchesText(recommendation.finish, "matte") && (
                <p className="recommendation-data-note">
                  Finish matte ditampilkan sebagai alternatif, tetapi dapat terasa
                  lebih kering pada sebagian orang.
                </p>
              )}
            {recommendation.matchesSkinType === false && (
              <p className="recommendation-data-note">
                Data jenis kulit untuk finish ini belum tersedia; pilihan memakai
                kecocokan tone saja.
              </p>
            )}
            {recommendation.candidateCount > 0 && (
              <p className="recommendation-criteria">
                {recommendation.candidateCount > 1
                  ? `Contoh 1 dari ${recommendation.candidateCount} shade dengan finish ini.`
                  : "Satu shade dengan finish ini tercatat di katalog."}
                {" "}Kecocokan shade yang lebih presisi belum tersedia.
              </p>
            )}
            {renderRecommendedProducts([recommendation.product], emptyMessage)}
          </section>
          ))}
      </div>
    ) : (
      <p className="recommended-products-empty">{emptyMessage}</p>
    );

  useEffect(() => {
    let isCurrent = true;
    let loadedSession;

    const loadModel = async () => {
      setIsModelLoading(true);
      setModelError("");
      setModelSession(null);

      let session;
      try {
        const externalDataResponse = await fetch(
          "/models/mobilenetv2_trueskin.onnx.data"
        );
        if (!externalDataResponse.ok) {
          throw new Error(
            `Berkas bobot eksternal gagal dimuat (HTTP ${externalDataResponse.status}).`
          );
        }
        const externalWeights = new Uint8Array(
          await externalDataResponse.arrayBuffer()
        );
        if (externalWeights.length === 0) {
          throw new Error("Berkas bobot eksternal ONNX kosong.");
        }

        session = await ort.InferenceSession.create(
          "/models/mobilenetv2_trueskin.onnx",
          {
            executionProviders: ["wasm"],
            externalData: [
              {
                path: "mobilenetv2_trueskin.onnx.data",
                data: externalWeights,
              },
            ],
          }
        );
        if (!session.inputNames[0] || !session.outputNames[0]) {
          throw new Error("Model ONNX tidak memiliki input atau output yang dapat digunakan.");
        }

        const probeTensor = new ort.Tensor(
          "float32",
          new Float32Array(3 * MODEL_INPUT_SIZE * MODEL_INPUT_SIZE),
          [1, 3, MODEL_INPUT_SIZE, MODEL_INPUT_SIZE]
        );
        const probeOutputs = await session.run({
          [session.inputNames[0]]: probeTensor,
        });
        const probeLogits = probeOutputs[session.outputNames[0]]?.data;
        if (!probeLogits || probeLogits.length !== SKIN_TONE_CLASSES.length) {
          throw new Error("Output model ONNX tidak sesuai dengan enam kelas tone kulit.");
        }
        softmax(Array.from(probeLogits));

        loadedSession = session;
        if (isCurrent) {
          setModelSession(session);
        } else {
          await session.release();
        }
      } catch (error) {
        if (session) {
          try {
            await session.release();
          } catch (releaseError) {
            console.error("Gagal melepas sesi model ONNX yang tidak valid:", releaseError);
          }
        }
        console.error("Gagal memuat model ONNX skin tone:", error);
        if (isCurrent) {
          const message =
            error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
          setModelError(`Model ONNX tidak dapat digunakan. ${message}`);
        }
      } finally {
        if (isCurrent) setIsModelLoading(false);
      }
    };

    loadModel();
    return () => {
      isCurrent = false;
      if (loadedSession) {
        loadedSession.release().catch((error) => {
          console.error("Gagal melepas sesi model ONNX:", error);
        });
      }
    };
  }, [modelLoadAttempt]);

  const handleCaptureComplete = async (imageSrc) => {
    setIsCameraActive(false);
    setIsAnalyzing(true);
    setCapturedImage(imageSrc);
    setAnalysisResult(null);
    setAnalysisError("");
    let predictionSucceeded = false;

    try {
      if (!modelSession) throw new Error("Model ONNX belum siap.");

      const imgElement = new Image();
      await new Promise((resolve, reject) => {
        imgElement.onload = resolve;
        imgElement.onerror = () => reject(new Error("Foto gagal dimuat untuk dianalisis."));
        imgElement.src = imageSrc;
      });

      const canvas = document.createElement("canvas");
      canvas.width = MODEL_INPUT_SIZE;
      canvas.height = MODEL_INPUT_SIZE;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("Canvas tidak dapat digunakan untuk preprocessing gambar.");

      context.drawImage(imgElement, 0, 0, MODEL_INPUT_SIZE, MODEL_INPUT_SIZE);
      const { data: pixels } = context.getImageData(
        0,
        0,
        MODEL_INPUT_SIZE,
        MODEL_INPUT_SIZE
      );
      const pixelsPerChannel = MODEL_INPUT_SIZE * MODEL_INPUT_SIZE;
      const inputData = new Float32Array(3 * pixelsPerChannel);

      for (let pixel = 0; pixel < pixelsPerChannel; pixel += 1) {
        for (let channel = 0; channel < 3; channel += 1) {
          const normalizedPixel = pixels[pixel * 4 + channel] / 255;
          inputData[channel * pixelsPerChannel + pixel] =
            (normalizedPixel - IMAGENET_MEAN[channel]) / IMAGENET_STD[channel];
        }
      }

      const inputTensor = new ort.Tensor("float32", inputData, [
        1,
        3,
        MODEL_INPUT_SIZE,
        MODEL_INPUT_SIZE,
      ]);
      const inputName = modelSession.inputNames[0];
      const outputName = modelSession.outputNames[0];
      const outputs = await modelSession.run({ [inputName]: inputTensor });
      const logits = outputs[outputName]?.data;

      if (!logits || logits.length !== SKIN_TONE_CLASSES.length) {
        throw new Error("Output model ONNX tidak sesuai dengan enam kelas tone kulit.");
      }

      const probabilities = softmax(Array.from(logits));
      const classScores = probabilities
        .map((confidence, index) => ({
          tone: SKIN_TONE_CLASSES[index],
          confidence,
        }))
        .sort((left, right) => right.confidence - left.confidence);
      const topConfidence = classScores[0]?.confidence ?? 0;
      const secondConfidence = classScores[1]?.confidence ?? 0;
      const isUncertain =
        topConfidence < UNCERTAIN_CONFIDENCE_THRESHOLD ||
        topConfidence - secondConfidence < UNCERTAIN_MARGIN_THRESHOLD;
      const selectedCandidates = isUncertain ? classScores.slice(0, 3) : classScores.slice(0, 1);
      const candidateTones = selectedCandidates.map((item) => ({
        tone: item.tone,
        confidence: item.confidence,
        mappedTone: MAPPING_SKINTONE[item.tone] || "",
      }));
      const result = {
        tone: classScores[0].tone,
        confidence: classScores[0].confidence,
        classScores,
        isUncertain,
        candidateTones,
      };
      predictionSucceeded = true;
      setAnalysisResult(result);

      try {
        const { error } = await supabase.from("skin_tone_logs").insert({
          predicted_tone: result.tone,
          confidence_score: result.confidence,
          skin_type: skinType,
        });
        if (error) throw error;
      } catch (error) {
        console.error("Gagal menyimpan hasil ke tabel skin_tone_logs:", error);
        throw error;
      }
    } catch (error) {
      console.error("Gagal memproses analisis skin tone:", error);
      if (predictionSucceeded) {
        setAnalysisError(
          "Hasil analisis tersedia, tetapi gagal disimpan ke Riwayat Analisis."
        );
      } else if (error instanceof Error) {
        setAnalysisError(error.message);
      } else {
        setAnalysisError("Analisis skin tone gagal karena kesalahan yang tidak diketahui.");
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand"><img src={logoImage} alt="Logo" className="brand-logo" /></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-list">
          {navItems.map((item) => (
            <button key={item.id} className={`nav-item ${activeTab === item.id ? "active" : ""}`} onClick={() => setActiveTab(item.id)}>
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left"><h1>Selamat datang, <em>Malika!</em></h1></div>
        </header>

        <div className="page-content">
          {activeTab === "dashboard" && (
            <section className="hero-card">
              <div className="hero-copy">
                <h2>Temukan warna terbaik untuk setiap <em>versi dirimu.</em></h2>
                <button className="primary-button" onClick={() => setActiveTab("scan")}>Mulai Face Scan →</button>
              </div>
              <div className="hero-image"><img src={dashboardImage} alt="Dashboard" className="hero-img" /></div>
            </section>
          )}

          {activeTab === "scan" && (
            <section className="scan-page">
              <h1>Mulai Analisis Personal Color</h1>
              <p className="scan-description">Analisis tone kulit dijalankan langsung di browser menggunakan ONNX Runtime.</p>

              {isModelLoading ? (
                <p className="scan-model-status" role="status">Memuat AI...</p>
              ) : modelError ? (
                <div className="scan-error" role="alert">
                  <p>{modelError}</p>
                  <button className="scan-retry-button" onClick={() => setModelLoadAttempt((attempt) => attempt + 1)}>
                    Coba muat ulang
                  </button>
                </div>
              ) : isAnalyzing ? (
                <p className="scan-model-status" role="status">Menganalisis gambar...</p>
              ) : isCameraActive ? (
                <CameraScanner
                  onCaptureComplete={handleCaptureComplete}
                  onClose={() => setIsCameraActive(false)}
                />
              ) : (
                <>
                <SkinQuiz
                  value={skinType}
                  onChange={setSkinType}
                  preferences={productPreferences}
                  onPreferenceChange={updateProductPreference}
                />
                  {analysisError && <p className="scan-error" role="alert">{analysisError}</p>}
                  {analysisResult && (
                    <>
                      <div
                        className={`scan-result ${analysisResult.isUncertain ? "scan-result-uncertain" : ""}`}
                        aria-live="polite"
                      >
                        <p className="scan-result-label">HASIL ANALISIS</p>
                        {capturedImage && (
                          <img
                            src={capturedImage}
                            alt="Foto wajah hasil tangkapan kamera"
                            className="scan-captured-photo"
                          />
                        )}
                        {analysisResult.isUncertain ? (
                          <>
                            <h2>Hasil kamera belum cukup meyakinkan</h2>
                            <p>
                              Model tidak cukup yakin pada satu tone tunggal. Berikut 3
                              kemungkinan teratas berdasarkan skor model (asli); ambil
                              foto ulang dan uji swatch untuk hasil yang lebih pasti.
                            </p>
                            <ul className="scan-candidate-tones">
                              {candidateTones.map((candidate) => (
                                <li key={candidate.tone}>
                                  <strong>{candidate.tone}</strong> (
                                  {candidate.mappedTone || "Belum dipetakan"}) —{" "}
                                  {Math.round(candidate.confidence * 100)}%
                                </li>
                              ))}
                            </ul>
                          </>
                        ) : (
                          <>
                            <h2>
                              Tone Kulit: <span>{analysisResult.tone}</span>
                            </h2>
                            <p>
                              Kategori katalog:{" "}
                              <strong>{mappedTone || "Belum dipetakan"}</strong>
                            </p>
                            <p>
                              Skor keyakinan model:{" "}
                              <strong>
                                {Math.round(analysisResult.confidence * 100)}%
                              </strong>
                            </p>
                          </>
                        )}
                      </div>
                      <section
                        className="scan-transparency"
                        aria-labelledby="scan-transparency-title"
                      >
                        <h3 id="scan-transparency-title">
                          Bagaimana hasil ini ditentukan?
                        </h3>
                        <p>
                          Model membandingkan foto dengan enam label tone dan memilih
                          label dengan skor tertinggi. Skor ini adalah keluaran softmax
                          model, bukan angka akurasi terukur atau jaminan bahwa hasilnya
                          benar.
                        </p>
                        {analysisResult.isUncertain && (
                          <p className="scan-transparency-note" role="status">
                            Karena skor teratas berdekatan atau masih rendah, aplikasi
                            menampilkan 3 kemungkinan teratas beserta skor model asli.
                            Untuk hasil lebih meyakinkan: ambil foto ulang di cahaya alami
                            merata dari depan, lepaskan filter/makeup tebal bila
                            memungkinkan, posisikan wajah tegak di bingkai, dan ulangi
                            beberapa kali. Tetap uji shade (swatch) di area rahang/garis
                            rahang.
                          </p>
                        )}
                        <p className="scan-transparency-note">
                          AI saat ini hanya memprediksi label tone dari foto. AI belum
                          menganalisis undertone, kerutan, kemerahan, jerawat, atau
                          masalah area wajah lainnya. Pencahayaan, filter, makeup, dan
                          kamera dapat memengaruhi foto, tetapi pengaruhnya tidak diukur
                          satu per satu. Pilihan jenis kulit dan preferensi produk di
                          bawah ini berasal dari pengguna dan tidak mengubah prediksi
                          tone.
                        </p>
                        <p className="scan-transparency-note">
                          Untuk kepastian akhir warna foundation/cushion, uji produk
                          langsung di area rahang dan lihat hasilnya setelah beberapa
                          waktu karena oksidasi bisa mengubah warnanya.
                        </p>
                      </section>
                      <section
                        className="recommended-products"
                        aria-labelledby="recommended-products-title"
                      >
                        <h2 id="recommended-products-title">Rekomendasi Produk</h2>
                        {analysisResult.isUncertain && (
                          <p className="recommendation-data-note" role="status">
                            Karena hasil kamera belum cukup meyakinkan, rekomendasi di bawah
                            ditampilkan untuk 3 kemungkinan tone teratas. Bandingkan dan
                            lakukan swatch di rahang sebelum memilih shade akhir; ambil foto
                            ulang dapat membantu memperjelas hasil.
                          </p>
                        )}
                        {recommendationGroups.map((group, groupIndex) => (
                          <div
                            className="tone-recommendation-group"
                            key={`${group.tone}-${groupIndex}`}
                          >
                            {analysisResult.isUncertain && (
                              <h3 className="tone-recommendation-heading">
                                Pilihan {groupIndex + 1}: {group.tone} (
                                {group.mappedTone || "Belum dipetakan"})
                              </h3>
                            )}
                            <section
                              className="recommendation-group"
                              aria-labelledby={`cushion-recommendations-title-${groupIndex}`}
                            >
                              <h3 id={`cushion-recommendations-title-${groupIndex}`}>
                                Cushion
                              </h3>
                              <p className="recommendation-criteria">
                                Dicocokkan berdasarkan: {group.cushionCriteria.join(" · ")}.
                              </p>
                              <p className="recommendation-criteria">
                                Produk dikelompokkan menurut finish yang tercatat di
                                katalog; satu pilihan utama ditampilkan untuk tiap finish.
                              </p>
                              {group.isUsingCushionToneFallback && (
                                <p className="recommendation-data-note" role="status">
                                  Belum ada shade cushion dengan kategori tone ini di
                                  katalog. Produk yang ditampilkan adalah kandidat umum dan
                                  belum dipastikan cocok dengan tone.
                                </p>
                              )}
                              {group.selectedCoverage && group.isUsingCoverageFallback && (
                                <p className="recommendation-data-note" role="status">
                                  Belum ada produk cushion dengan coverage{" "}
                                  {COVERAGE_LABELS[group.selectedCoverage] ||
                                    group.selectedCoverage}{" "}
                                  untuk kandidat tone ini; rekomendasi menampilkan coverage
                                  lain yang tersedia.
                                </p>
                              )}
                              {group.selectedCoverage && !group.isUsingCoverageFallback && (
                                <p className="recommendation-data-note" role="status">
                                  Rekomendasi cushion difilter berdasarkan pilihan coverage{" "}
                                  {COVERAGE_LABELS[group.selectedCoverage] ||
                                    group.selectedCoverage}
                                  .
                                </p>
                              )}
                              {group.cushionUnclassifiedFinishCount > 0 && (
                                <p className="recommendation-data-note" role="status">
                                  {group.cushionUnclassifiedFinishCount} produk cushion
                                  tidak ditampilkan karena data finish-nya belum tercatat.
                                </p>
                              )}
                              {renderFinishRecommendations(
                                group.cushionFinishRecommendations,
                                "Belum ada produk cushion dengan data finish di katalog."
                              )}
                              <p className="recommendation-data-note">
                                Ingat: uji shade cushion/foundation di area rahang dan
                                tunggu beberapa waktu untuk melihat kemungkinan oksidasi.
                              </p>
                            </section>
                            <section
                              className="recommendation-group"
                              aria-labelledby={`lip-recommendations-title-${groupIndex}`}
                            >
                              <h3 id={`lip-recommendations-title-${groupIndex}`}>
                                Produk bibir
                              </h3>
                              <p className="recommendation-criteria">
                                {productPreferences.lip.condition
                                  ? `Keadaan bibir pilihanmu: ${lipConditionLabels[productPreferences.lip.condition]}.`
                                  : "Keadaan bibir belum dipilih; rekomendasi dikelompokkan menurut finish yang tersedia."}
                              </p>
                              <p className="recommendation-criteria">
                                {group.isUsingLipToneFallback
                                  ? "Katalog belum memetakan shade lip berdasarkan kategori tone ini."
                                  : `Ada shade lip yang tercatat untuk kategori tone ${group.mappedTone || "ini"}.`}
                              </p>
                              {isDryLipCondition && group.hasNonMatteLipFinish && (
                                <p className="recommendation-data-note" role="status">
                                  Perkiraan sementara: finish non-matte ditampilkan lebih
                                  dahulu untuk bibir kering. Finish bukan data formula;
                                  periksa klaim produk karena hasilnya dapat berbeda.
                                </p>
                              )}
                              {isDryLipCondition && !group.hasNonMatteLipFinish && (
                                <p className="recommendation-data-note" role="status">
                                  Tidak ada finish non-matte di data kandidat lip. Semua
                                  finish yang tersedia tetap ditampilkan.
                                </p>
                              )}
                              {productPreferences.lip.condition === "normal" && (
                                <p className="recommendation-data-note" role="status">
                                  Katalog belum mencatat formula atau kecocokan produk bibir
                                  untuk kondisi normal; keadaan bibir belum dipakai untuk
                                  memfilter produk.
                                </p>
                              )}
                              {group.isUsingLipToneFallback && (
                                <p className="recommendation-data-note" role="status">
                                  Rekomendasi lip ini memakai finish produk yang tersedia,
                                  bukan kecocokan tone yang terverifikasi.
                                </p>
                              )}
                              {group.lipUnclassifiedFinishCount > 0 && (
                                <p className="recommendation-data-note" role="status">
                                  {group.lipUnclassifiedFinishCount} produk lip tidak
                                  ditampilkan karena data finish-nya belum tercatat.
                                </p>
                              )}
                              {renderFinishRecommendations(
                                group.lipFinishRecommendations,
                                "Belum ada produk bibir dengan data finish di katalog.",
                                { prioritizeNonMatte: isDryLipCondition }
                              )}
                            </section>
                          </div>
                        ))}
                      </section>
                    </>
                  )}
                  <button
                    className="scan-start-button"
                    onClick={() => {
                      setAnalysisError("");
                      setAnalysisResult(null);
                      setCapturedImage(null);
                      setIsCameraActive(true);
                    }}
                    disabled={!skinType}
                  >
                    {skinType ? "Mulai Kamera Cerdas (AI)" : "Pilih kondisi kulit terlebih dahulu"}
                  </button>
                </>
              )}
            </section>
          )}

          {activeTab === "history" && <HistoryList />}
        </div>
      </div>
    </div>
  );
}

export default App;