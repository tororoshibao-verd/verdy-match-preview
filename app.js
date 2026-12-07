// VerdyAppsのAndroid版と同じ、記事の読み取り用Web API。
const apiUrl = "https://script.google.com/macros/s/AKfycbwiICOPlFMHtFv23q8ESYsZFzOb183a1sCL_EJTvPJ1fQ0jyGdtvOYPH6NPheTmA6Eq/exec?type=preview";
const $loadButton = $("#load");
const $sampleButton = $("#sample");
const $statusMessage = $("#status");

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
  $("#lead").text(data.lead);
  const $sectionsContainer = $("#sections").empty();

  for (const section of data.sections ?? []) {
    $sectionsContainer.append($("<h3>").text(section.title));
    for (const paragraph of section.paragraphs) {
      $sectionsContainer.append($("<p>").text(paragraph));
    }
  }
  $("#fixture").text(match.homeTeamName + " vs " + match.awayTeamName);
  $("#competition").text([match.competition, match.round].filter(Boolean).join(" ／ "));
  const kickoff = Date.parse(match.kickoffAt);
  $("#kickoff").text(Number.isFinite(kickoff)
    ? japanTime.format(kickoff) + " キックオフ（日本時間）" : "キックオフ時刻未定");
  $("#json").text(JSON.stringify(data, null, 2));
  $("#article, #inspector").prop("hidden", false);
}

function showLoadError(error) {
  console.warn("プレビューの取得に失敗しました。", error);
  $statusMessage.text("取得できませんでした。再度試すか、「保存した見本を見る」を押してください。");
}

$loadButton.on("click", () => {
  $loadButton.prop("disabled", true);
  $sampleButton.prop("disabled", true);
  $("#article, #inspector").prop("hidden", true);
  $statusMessage.text("VerdyAppsからプレビューを取得中…");

  // ① GETで記事を取得する。
  $.ajax({
    url: apiUrl,
    type: "GET",
    dataType: "json",
    timeout: 15000,
  })
    .done((data) => {
      // ② jQueryがJSONを変換し、読み込んだオブジェクトをdataに渡す。
      try {
        displayPreview(data);
        $statusMessage.text("VerdyAppsのAPIから取得しました。");
      } catch (error) {
        showLoadError(error);
      }
    })
    .fail((_request, status, error) => {
      showLoadError(error || status);
    })
    .always(() => {
      $loadButton.prop("disabled", false);
      $sampleButton.prop("disabled", false);
    });
});

$sampleButton.on("click", () => {
  displayPreview(sample);
  $statusMessage.text("保存した見本を表示中（2026年12月7日取得・JSONは抜粋）。");
});
