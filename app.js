const video = document.getElementById('video');
const statusDiv = document.getElementById('status');
let model;

const animalMap = {
    'chihuahua' : {ja: 'チワワ'},
    'toy poodle' : {ja: 'トイプードル'},
    'golden retriever' : {ja:'ゴールデンレトリバー'},
    'dachshund' : {ja:'ダックスフンド'},
};

async function setupCamera() {
    try{
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {facingMode: 'environment' },
            audio: false
        });
        video.srcObject = stream;
        return new Promise((resolve) => video.onloadedmetadata = () => resolve(video));
    } catch (e) {
        statusDiv.innerText = "カメラの起動に失敗" + e.message;
    }
}

async function initAI() {
    statusDiv.innerText = "カメラと１０００種類識別AIを準備中…";
    await setupCamera();

    try{
        model = await mobilenet.load({ version: 2, alpha: 1.0 });
        statusDiv.innerText ="準備完了！カメラに物を映してください。";
        predictLoop();
    } catch (e) {
        statusDiv.innerText = "AIの読み込みに失敗しました:" + e.message;
        console.error(e);
    }
}

async function predictLoop() {
    if (video.readyState >= 2) {
        try {
            const predictions = await model.classify(video, 5);

            let found = null;
            let foundData = null;

            for (let pred of predictions) {
                const lowerName = pred.className.toLowerCase();
                const matchedKey = Object.keys(animalMap).find(
                    key => lowerName.includes(key)
                );
                if (matchedKey && pred.probability >= 0.10) {
                    found = {name: matchedKey, probability: pred.probability };
                    foundData = animalMap[matchedKey];
                    break;
                }
            }

            if (found && foundData) {
                const score = Math.round(found.probability * 100);
                statusDiv.innerHTML = `
                    <div style="color:#00df89; font-size:1.2rem; font-weight:blod; margin-bottom:5px;">
                        動物図鑑に登録！
                    </div>
                    <span style="front-size:1.8rem; front-weight:blod; color:#ffffff; background-color:#1a5276; padding:4px 12px; border-radius:8px;">
                    ${foundData.emoji} ${foundData.ja}
                    </span>
                    <span style="font-size:1.1rem; color:#aaa; margin-left:8px">
                        確信度 ${score}%
                    </span>
                `;
            } else {
                const hint = predictions[0].className.split(',')[0];
                statusDiv.innerHTML =`
                    <span style="color:#888; font-size:1.2rem;">
                        探索中…（予測： ${hint})
                    </span>
                `;
            }

        } catch (err) {
            console.error(err);
        }
    }
    window.requestAnimationFrame(predictLoop);
}

// const predictions = await model.classify(video, 5);

// let found = null;
// let foundData = null;

// for (let pred of predictions) {
//     const lowerName = pred.className.toLowerCase();
//     const matchedKey = Object.keys(animalMap).find(
//         key => lowerName.includes(key)
//     );
//     if (matchedKey && pred.probability >= 0.10) {
//         found = {name: matchedKey, probability: pred.probability };
//         foundData = animalMap[matchedKey];
//         break;
//     }
// }

// if (found && foundData) {
//     const score = Math.round(found.probability * 100);
//     statusDiv.innerHTML = `
//         <div style="color:#00df89; font-size:1.2rem; font-weight:blod; margin-bottom:5px;">
//         `
// }

window.addEventListener('load', initAI);