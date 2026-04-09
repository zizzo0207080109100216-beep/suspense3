let score = 0;
let step = 0;
let lives = 3;

const STEPS = [
    {
        scene: "霧雨の降る深夜。高級ホテルのロビーで、スーツ姿の男性・桐嶋が突然倒れた。<br>「うっ…！」<br>彼は胸を抑え、大理石の床に崩れ落ちたまま動かない。",
        situation: "あなたは真っ先に駆け寄った。まず何をすべきか？",
        choices: [
            { text: "意識があるか肩を叩き、大声で呼びかける", c: true },
            { text: "冷たい水を汲んできて顔にかける", c: false },
            { text: "心臓マッサージをいきなり開始する", c: false }
        ],
        ok: "正解です。反応の確認が救命の第一歩です。「もしもし！大丈夫ですか！」",
        info: "反応がないことを確認しました。次は応援を呼びます。"
    },
    {
        scene: "桐嶋は反応しない。呼吸も不規則で、死戦期呼吸（あえぐような呼吸）のようだ。<br>周りには数人の宿泊客が不安そうにこちらを見ている。",
        situation: "周囲の人への「協力の要請」として正しいのは？",
        choices: [
            { text: "「誰かー！誰でもいいから助けて！」と叫ぶ", c: false },
            { text: "「あなた119番！あなたAEDを！」と指をさして頼む", c: true },
            { text: "自分でスマホを取り出し119番する", c: false }
        ],
        ok: "正解！特定の人に役割（119番とAED）を指示することで、人は動いてくれます。",
        info: "傍観者効果を防ぐために重要なアクションです。"
    },
    {
        isCall: true,
        scene: "指名された宿泊客が119番をスピーカーフォンで繋いだ。<br>オペレーター：『119番です。消防ですか？救急ですか？』",
        situation: "【119番通報】適切な情報を選択してください。",
        options: ["救急です", "ホテル・グランドネビュラのロビーです", "50代男性、意識と呼吸がありません"],
        info: "「場所」「状況」「状態」を簡潔に伝えます。"
    },
    {
        isSearch: true,
        scene: "瀬戸夏帆（フロント係）が叫ぶ。「AED！ロビーの壁のどこかにあるはずです！」",
        situation: "【AED捜索】壁にある赤いAEDボックスをタップしてください！",
        info: "中央の柱付近に注目してください。"
    },
    {
        scene: "AEDが届いた。桐嶋の胸をはだけ、パッドを準備する。<br>自動音声：『パッドを装着してください』",
        situation: "パッドを貼る正しい位置は？",
        choices: [
            { text: "胸の真ん中に縦に2枚貼る", c: false },
            { text: "右胸の上（鎖骨の下）と左脇腹", c: true },
            { text: "背中に2枚貼る", c: false }
        ],
        ok: "完璧です。心臓を挟み込むように貼ることで、電流が効率よく流れます。",
        info: "肌に密着するように、汗を拭いてから貼りましょう。"
    },
    {
        scene: "AEDが心電図を解析中…<br>自動音声：『ショックが必要です。充電しています。患者から離れてください！』",
        situation: "電気ショックのボタンを押す直前、何をする？",
        choices: [
            { text: "「離れて！」と叫び、誰も触れていないのを確認する", c: true },
            { text: "桐嶋の手を握って励まし続ける", c: false },
            { text: "効果を高めるため、胸を強く圧迫したままにする", c: false }
        ],
        ok: "正解です。感電事故を防ぐため、周囲の安全確認は絶対です。",
        info: "「離れて！」の合図で全員が離れたのを確認します。"
    },
    {
        isCPR: true,
        scene: "ショック完了。「ただちに胸骨圧迫を開始してください」<br>桐嶋の鼓動を、あなたの両手に託された。",
        situation: "【胸骨圧迫】ボタンを30回、リズムよく連打してください！",
        info: "5cm沈む強さで、絶え間なく続けます。"
    }
];

function updateLife() {
    const container = document.getElementById('life-container');
    container.innerHTML = '';
    for (let i = 0; i < 3; i++) {
        container.innerHTML += `<div class="dot ${i < lives ? '' : 'off'}"></div>`;
    }
}

function render() {
    const data = STEPS[step];
    const screen = document.getElementById('game-screen');
    updateLife();

    if (lives <= 0) {
        screen.innerHTML = `<div class="story-panel"><p class="story-text">桐嶋は息を引き取った…。<br>あなたの迷いが、救えるはずの命を奪ってしまったのかもしれない。</p></div><div class="action-area"><button class="choice-btn" onclick="location.reload()">もう一度やり直す</button></div>`;
        return;
    }

    if (!data) {
        const rank = score > 1000 ? "S" : score > 800 ? "A" : "B";
        screen.innerHTML = `<div class="story-panel">
            <h1 style="color:var(--gold); text-align:center">救命成功</h1>
            <div class="ending-rank" style="text-align:center">${rank}</div>
            <p class="story-text" style="text-align:center">救急隊が到着した時、桐嶋の心臓は再び脈打ち始めていた。<br>霧雨の夜、あなたは一人の男の運命を変えたのだ。</p>
            <p style="text-align:center">最終スコア: ${score}</p>
            <button class="next-btn" style="display:block" onclick="location.reload()">再捜査（リトライ）</button>
        </div>`;
        return;
    }

    let actionHTML = '';
    if (data.isCall) {
        actionHTML = `<div class="call-log" id="call-log"><p class="msg-op">OP：119番です。どうされましたか？</p></div>`;
        actionHTML += data.options.map(opt => `<button class="choice-btn" onclick="addCallLog('${opt}')">${opt}</button>`).join('');
    } else if (data.isSearch) {
        actionHTML = `<div id="search-container"><div class="aed-hit" onclick="hitAED()">AED</div></div>`;
    } else if (data.isCPR) {
        actionHTML = `<p id="cpr-msg">連打してください！</p><div id="cpr-circle" onclick="cprTap()">PUSH</div><div class="progress-bar-wrap"><div id="progress-fill"></div></div>`;
    } else {
        actionHTML = data.choices.map((c, i) => `<button class="choice-btn" onclick="handleChoice(${c.c})">${c.text}</button>`).join('');
    }

    screen.innerHTML = `
        <div class="story-panel">
            <p class="story-text">${data.scene}</p>
            <p class="situation">${data.situation}</p>
        </div>
        <div class="action-area">
            ${actionHTML}
            <div id="res-box" class="result-box"></div>
            <button id="nxt-btn" class="next-btn" onclick="goNext()">次へ進む ▶</button>
        </div>
    `;
}

window.handleChoice = function(correct) {
    const res = document.getElementById('res-box');
    const nxt = document.getElementById('nxt-btn');
    res.style.display = 'block';
    nxt.style.display = 'block';
    if (correct) {
        res.innerHTML = STEPS[step].ok;
        res.className = "result-box ok";
        score += 100;
    } else {
        res.innerHTML = "桐嶋の容態が悪化した！判断を誤ったようだ。";
        res.className = "result-box ng";
        lives--;
    }
    document.getElementById('score').innerText = score;
    document.querySelectorAll('.choice-btn').forEach(b => b.style.display = 'none');
};

window.addCallLog = function(txt) {
    const log = document.getElementById('call-log');
    log.innerHTML += `<p class="msg-me">あなた：${txt}</p>`;
    score += 50;
    document.getElementById('score').innerText = score;
    if (log.children.length >= 4) {
        document.getElementById('nxt-btn').style.display = 'block';
    }
};

window.hitAED = function() {
    score += 200;
    document.getElementById('score').innerText = score;
    step++;
    render();
};

let cprCount = 0;
window.cprTap = function() {
    cprCount++;
    const fill = document.getElementById('progress-fill');
    fill.style.width = (cprCount / 30 * 100) + "%";
    if (cprCount >= 30) {
        score += 300;
        step++;
        render();
    }
};

window.goNext = function() {
    step++;
    cprCount = 0;
    render();
};

render();