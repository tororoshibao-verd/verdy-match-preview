// VerdyAppsのAndroid版と同じ、記事の読み取り用Web API。
const apiUrl = "https://script.google.com/macros/s/AKfycbwiICOPlFMHtFv23q8ESYsZFzOb183a1sCL_EJTvPJ1fQ0jyGdtvOYPH6NPheTmA6Eq/exec?type=preview";
const loadButton = document.querySelector("#load");
const sampleButton = document.querySelector("#sample");
const statusMessage = document.querySelector("#status");

// 12月7日に取得したレスポンスから、この画面で使う項目を抜粋。
const sample = {
  updatedAt: "2026-12-07T06:04:26+09:00",
  lead: "京都戦の手応えを天皇杯へ、東京Vは町田との再戦で外からの攻撃を封じて８強を狙う。",
  match: {
    competition: "天皇杯 JFA 第106回全日本サッカー選手権大会",
    round: "ラウンド16",
    kickoffAt: "2026-12-09T18:30:00+09:00",
    homeTeamName: "FC町田ゼルビア",
    awayTeamName: "東京ヴェルディ",
  },
};

const japanTime = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo", year: "numeric", month: "long", day: "numeric",
  weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

function displayPreview(data) {
  // ③ JSONの各項目を選んで、HTMLの対応する場所に表示する。
  const match = data.match;
  if (typeof data.lead !== "string" || !data.lead.trim() || !match?.homeTeamName || !match.awayTeamName) {
    throw new Error("プレビューの形式を確認できませんでした。");
  }
  document.querySelector("#lead").textContent = data.lead;
  const sectionsContainer = document.querySelector("#sections");
  sectionsContainer.replaceChildren();

  for (const sections of data.sections ?? []) {
    const heading = document.createElement("h3");
    heading.textContent = sections.title;
    sectionsContainer.append(heading);

    for (const paragraph of sections.paragraphs) {
      const text = document.createElement("p");
      text.textContent = paragraph;
      sectionsContainer.append(text);
    }
  }
  document.querySelector("#fixture").textContent = match.homeTeamName + " vs " + match.awayTeamName;
  document.querySelector("#competition").textContent = [match.competition, match.round].filter(Boolean).join(" ／ ");
  const kickoff = Date.parse(match.kickoffAt);
  document.querySelector("#kickoff").textContent = Number.isFinite(kickoff)
    ? japanTime.format(kickoff) + " キックオフ（日本時間）" : "キックオフ時刻未定";
  document.querySelector("#article").hidden = false;
  document.querySelector("#json").textContent = JSON.stringify(data, null, 2);
  document.querySelector("#inspector").hidden = false;
}

loadButton.addEventListener("click", async () => {
  loadButton.disabled = true;
  sampleButton.disabled = true;
  document.querySelector("#article").hidden = true;
  document.querySelector("#inspector").hidden = true;
  statusMessage.textContent = "VerdyAppsからプレビューを取得中…";
  try {
    // ① GETリクエストで次戦プレビューを取得する。
    const response = await fetch(apiUrl, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error("HTTP " + response.status);
    // ② JSONをJavaScriptで読めるオブジェクトに変換する。
    const data = await response.json();
    displayPreview(data);
    statusMessage.textContent = "VerdyAppsのAPIから取得しました。";
  } catch (error) {
    console.warn("プレビューの取得に失敗しました。", error);
    statusMessage.textContent = "取得できませんでした。再度試すか、「保存した見本を見る」を押してください。";
  } finally {
    loadButton.disabled = false;
    sampleButton.disabled = false;
  }
});

sampleButton.addEventListener("click", () => {
  displayPreview(sample);
  statusMessage.textContent = "保存した見本を表示中（2026年12月7日取得・JSONは抜粋）。";
});
