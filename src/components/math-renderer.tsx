import { useState, useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

interface Props {
  content: string;
}

const BASE_HEIGHT = 80;

export function MathRenderer({ content }: Props) {
  const [height, setHeight] = useState(BASE_HEIGHT);

  const onMessage = useCallback((e: any) => {
    try {
      const h = parseInt(e.nativeEvent.data, 10);
      if (h > 0) setHeight(h + 4);
    } catch {}
  }, []);

  const html = buildHtml(content);

  return (
    <View style={[styles.wrapper, { height }]}>
      <WebView
        source={{ html }}
        style={styles.webview}
        scrollEnabled={false}
        originWhitelist={['*']}
        onMessage={onMessage}
        injectedJavaScript={POST_HEIGHT_JS}
        javaScriptEnabled
      />
    </View>
  );
}

const POST_HEIGHT_JS = `
setTimeout(() => {
  window.ReactNativeWebView.postMessage(String(document.body.scrollHeight));
}, 300);
true;
`;

function buildHtml(body: string): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"><\/script>
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"><\/script>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 15px; line-height: 1.7; color: #1a1a1a;
    padding: 0; margin: 0; word-wrap: break-word;
  }
  h3 { font-size: 16px; margin: 14px 0 6px; }
  p { margin: 5px 0; }
  ul, ol { margin: 5px 0; padding-left: 20px; }
  li { margin: 3px 0; }
  .katex { font-size: 1.05em; }
</style>
</head>
<body>
${body}
<script>
  renderMathInElement(document.body, {
    delimiters: [
      {left: '\\\\(', right: '\\\\)', display: false},
      {left: '\\\\[', right: '\\\\]', display: true}
    ]
  });
<\/script>
</body>
</html>`;
}

const styles = StyleSheet.create({
  wrapper: { borderRadius: 12, overflow: 'hidden' },
  webview: { flex: 1 },
});
