export const TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@7/dist/tesseract.min.js';

export const OCR_HTML = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<script src="${TESSERACT_CDN}"></script>
</head>
<body>
<script>
  var workerPromise = null;
  function send(message) {
    window.ReactNativeWebView.postMessage(JSON.stringify(message));
  }
  function getWorker() {
    if (!workerPromise) {
      workerPromise = Tesseract.createWorker('eng', 1, {
        logger: function (m) {
          send({ type: 'progress', status: m.status, progress: m.progress || 0 });
        }
      });
      workerPromise.catch(function () { workerPromise = null; });
    }
    return workerPromise;
  }
  window.plannerRead = function (id, base64) {
    getWorker()
      .then(function (worker) { return worker.recognize('data:image/jpeg;base64,' + base64); })
      .then(function (result) { send({ type: 'result', id: id, text: result.data.text || '' }); })
      .catch(function (error) {
        send({ type: 'error', id: id, message: String((error && error.message) || error), online: navigator.onLine });
      });
  };
  send({ type: typeof Tesseract === 'undefined' ? 'unavailable' : 'ready' });
</script>
</body>
</html>`;
