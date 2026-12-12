import QrScanner from 'qr-scanner';
import './style.css';

QrScanner.WORKER_PATH = `${import.meta.env.BASE_URL}qr-scanner-worker.min.js`;

const video = document.querySelector('#camera');
const cameraView = document.querySelector('#camera-view');
const placeholder = document.querySelector('#camera-placeholder');
const status = document.querySelector('#camera-status');
const startButton = document.querySelector('#start-camera');
const switchButton = document.querySelector('#switch-camera');
const imageInput = document.querySelector('#image-input');
const resultContent = document.querySelector('#result-content');
const clearButton = document.querySelector('#clear-result');
const copyButton = document.querySelector('#copy-result');

let scanner;
let usingRearCamera = true;
let scanning = false;
let latestResult = '';

function setStatus(message, state = '') {
  status.textContent = message;
  status.dataset.state = state;
}

function showResult(text) {
  latestResult = text;
  resultContent.replaceChildren();

  const result = document.createElement('p');
  result.className = 'decoded-result';
  result.textContent = text;
  resultContent.append(result);
  clearButton.disabled = false;
  copyButton.disabled = false;
}

function clearResult() {
  latestResult = '';
  resultContent.innerHTML = '<p class="empty-result">読み取った内容がここに表示されます</p>';
  clearButton.disabled = true;
  copyButton.disabled = true;
}

function handleScan(result) {
  showResult(result.data);
  setStatus('QRコードを読み取りました', 'success');
  scanner.stop();
  scanning = false;
  cameraView.classList.remove('is-active');
  placeholder.hidden = false;
  switchButton.disabled = true;
  startButton.querySelector('span').textContent = 'もう一度読み取る';
}

function onDecodeError(error) {
  if (error !== 'No QR code found') {
    setStatus(`読み取りエラー: ${error}`, 'error');
  }
}

scanner = new QrScanner(video, handleScan, {
  onDecodeError,
  preferredCamera: 'environment',
  highlightScanRegion: true,
  highlightCodeOutline: true,
  returnDetailedScanResult: true,
});

startButton.addEventListener('click', async () => {
  if (scanning) {
    scanner.stop();
    scanning = false;
    cameraView.classList.remove('is-active');
    placeholder.hidden = false;
    switchButton.disabled = true;
    startButton.querySelector('span').textContent = 'カメラを起動';
    setStatus('カメラを停止しました');
    return;
  }

  setStatus('カメラを起動しています…');
  try {
    await scanner.start();
    scanning = true;
    cameraView.classList.add('is-active');
    placeholder.hidden = true;
    switchButton.disabled = false;
    startButton.querySelector('span').textContent = 'カメラを停止';
    setStatus('QRコードを枠内に合わせてください', 'active');
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'カメラを起動できませんでした', 'error');
  }
});

switchButton.addEventListener('click', async () => {
  usingRearCamera = !usingRearCamera;
  setStatus('カメラを切り替えています…');
  try {
    await scanner.setCamera(usingRearCamera ? 'environment' : 'user');
    setStatus('QRコードを枠内に合わせてください', 'active');
  } catch (error) {
    usingRearCamera = !usingRearCamera;
    setStatus(error instanceof Error ? error.message : 'カメラを切り替えられませんでした', 'error');
  }
});

imageInput.addEventListener('change', async () => {
  const [file] = imageInput.files ?? [];
  if (!file) return;

  setStatus('画像を解析しています…');
  try {
    const result = await QrScanner.scanImage(file, { returnDetailedScanResult: true });
    showResult(result.data);
    setStatus('画像からQRコードを読み取りました', 'success');
  } catch (error) {
    setStatus(error instanceof Error ? `画像を読み取れませんでした: ${error.message}` : '画像を読み取れませんでした', 'error');
  } finally {
    imageInput.value = '';
  }
});

clearButton.addEventListener('click', () => {
  clearResult();
  setStatus(scanning ? 'QRコードを枠内に合わせてください' : 'カメラを起動してください');
});

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(latestResult);
    setStatus('読み取り結果をコピーしました', 'success');
  } catch (error) {
    setStatus(error instanceof Error ? `コピーできませんでした: ${error.message}` : 'コピーできませんでした', 'error');
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {
      scope: import.meta.env.BASE_URL,
    }).catch((error) => {
      console.error('Service worker registration failed:', error);
    });
  });
}
