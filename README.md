# QRリーダー

Androidのブラウザーで使える、オフライン対応のQRコードリーダーです。カメラ映像と画像ファイルの両方から読み取れます。読み取りは端末内で行い、結果を外部へ送信しません。

## 起動

```sh
npm install
npm run dev
```

カメラを使うにはHTTPSが必要です（`localhost`を除く）。Android端末から試す場合は、HTTPSで公開したURLを開いてください。

## オフライン利用

一度オンラインでサイトを開き、Service Workerの登録とキャッシュが完了した後は、ホーム画面に追加したアプリをオフラインで利用できます。アプリ本体、QR解析コード、スキャナー用Workerはローカルにキャッシュされます。

本番用ファイルは `npm run build` で `dist/` に生成されます。

## GitHub Pagesへの公開

`main` ブランチへのpushでGitHub Actionsがビルド・公開します。公開URLは <https://malu-a11y.github.io/qr1/> です。
初回はリポジトリの Settings > Pages で、Build and deployment の Source を「GitHub Actions」に設定してください。