// ★忘れずに！ js/config.js に APIキーを設定する

// APIキーの情報を読み込む
import { GEMINI_API_KEY } from './config.js';
// Gemini ライブラリを読み込む
import { GoogleGenerativeAI } from 'https://esm.run/@google/generative-ai';

// ライブラリを初期化
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// メッセージ送信ボタンが押された時の処理
$('#send').on('click', function () {
    const userMessage = $('#user-input').val();
    if (!userMessage) return;

    $('#user-input').val('');
    callGeminiAPI(userMessage);
});

// Gemini API呼び出し関数
async function callGeminiAPI(message) {
    $('#response').html('最新情報を検索中...');

    try {
        const model = genAI.getGenerativeModel({ 
            model: "gemini-2.5-flash",
            // Google検索ツールを有効化
            tools: [{ googleSearch: {} }] 
        });

        const result = await model.generateContent(message);
        const response = await result.response;
        
        // 1. AIのメイン回答を取得
        let aiText = response.text();
        
        // 2. 出典元（グラウンディング）情報の取得を試みる
        let sourceHtml = "";
        const metadata = response.candidates?.[0]?.groundingMetadata;

        // 出典データがある場合、リンク集を作成する
        if (metadata && metadata.groundingChunks) {
            sourceHtml += '<div style="margin-top: 15px; border-top: 1px solid #ccc; padding-top: 10px; font-size: 0.8rem;">';
            sourceHtml += '<strong>出典元:</strong><ul style="list-style: none; padding: 0;">';
            
            metadata.groundingChunks.forEach((chunk, index) => {
                if (chunk.web) {
                    sourceHtml += `<li><a href="${chunk.web.uri}" target="_blank" style="color: #0066cc;">${chunk.web.title}</a></li>`;
                }
            });
            
            sourceHtml += '</ul></div>';
        }

        // 3. 回答と出典を合わせて表示
        // .text() ではなく .html() を使うことで、リンク（<a>タグ）を有効にします
        $('#response').html(aiText + sourceHtml);

    } catch (error) {
        console.error("エラー:", error);
        $('#response').text("エラーが発生しました: " + error.message);
    }
}
