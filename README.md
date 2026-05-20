# 物語英単語 PWA

ラスト一文ストーリーで英単語を覚えるための、スマホ・iPad向けPWA教材です。

## 使い方

1. このフォルダ内のファイルを、GitHubリポジトリの直下にアップロードします。
2. GitHubのリポジトリで `Settings` → `Pages` を開きます。
3. `Deploy from a branch` を選び、Branch を `main`、Folder を `/root` にして保存します。
4. 発行されたURLをスマホ・iPadで開きます。
5. iPhone/iPadはSafariの共有ボタンから「ホーム画面に追加」を選びます。

## 単語を増やす方法

`words.json` を編集します。

```json
{
  "id": "embark",
  "word": "embark",
  "meaning": "乗り出す、始める",
  "pattern": "embark on 〜",
  "sentence": "And that was the day she finally embarked on her own adventure.",
  "translation": "そしてその日、彼女はついに自分自身の冒険に乗り出した。",
  "story": "駅のホームで、彼女は小さなリュックを握りしめていた。",
  "world": "冒険",
  "level": "中学〜高校",
  "tags": ["journey", "challenge", "start"]
}
```

## 注意

- 生徒名、成績、個別コメントなどの個人情報は入れないでください。
- チェック状況は、生徒それぞれの端末内に保存されます。
- `service-worker.js` を変更したときは、`CACHE_NAME` の `v1` を `v2` のように変更すると更新されやすくなります。
