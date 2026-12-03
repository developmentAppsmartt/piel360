import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { useBranding } from '../../context/BrandingContext';

const TAWK_PROPERTY = '6a9cd4b0d0128c34498225b8';
const TAWK_WIDGET = '1k1q9tkba';

function buildTawkHtml(input: {
  name: string;
  email: string;
  userId: string;
  role: string;
}): string {
  const visitor = {
    name: input.name,
    ...(input.email ? { email: input.email } : {}),
  };
  const attributes = {
    name: input.name,
    ...(input.email ? { email: input.email } : {}),
    'user-id': input.userId,
    role: input.role,
    app: 'piel360-mobile',
  };

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
  <style>
    html, body { margin: 0; padding: 0; height: 100%; width: 100%; background: #fff; overflow: hidden; }
    #tawk-embed { margin: 0; padding: 0; height: 100%; width: 100%; overflow: auto; -webkit-overflow-scrolling: touch; }
  </style>
</head>
<body>
  <div id="tawk-embed"></div>
  <script>
    var Tawk_API = Tawk_API || {};
    var Tawk_LoadStart = new Date();
    Tawk_API.embedded = 'tawk-embed';
    Tawk_API.visitor = ${JSON.stringify(visitor)};
    Tawk_API.onLoad = function () {
      var attrs = ${JSON.stringify(attributes)};
      if (typeof Tawk_API.setAttributes === 'function') {
        Tawk_API.setAttributes(attrs, function () {});
      }
      if (typeof Tawk_API.maximize === 'function') {
        Tawk_API.maximize();
      }
    };
    (function () {
      var s1 = document.createElement('script');
      var s0 = document.getElementsByTagName('script')[0];
      s1.async = true;
      s1.src = 'https://embed.tawk.to/${TAWK_PROPERTY}/${TAWK_WIDGET}';
      s1.charset = 'UTF-8';
      s1.setAttribute('crossorigin', '*');
      s0.parentNode.insertBefore(s1, s0);
    })();
    function scrollFocusedIntoView(target) {
      if (!target || typeof target.scrollIntoView !== 'function') return;
      setTimeout(function () {
        try { target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' }); }
        catch (e) { target.scrollIntoView(true); }
      }, 120);
    }
    document.addEventListener('focusin', function (event) {
      scrollFocusedIntoView(event.target);
    }, true);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', function () {
        var active = document.activeElement;
        if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)) {
          scrollFocusedIntoView(active);
        }
      });
    }
  </script>
</body>
</html>`;
}

type SupportTawkChatProps = {
  name: string;
  email: string;
  userId: string;
  role: string;
};

/** Chat embebido de Tawk.to (complemento al formulario de solicitud). */
export function SupportTawkChat({
  name,
  email,
  userId,
  role,
}: SupportTawkChatProps) {
  const branding = useBranding();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const html = useMemo(
    () => buildTawkHtml({ name, email, userId, role }),
    [name, email, userId, role],
  );

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const onShow = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const onHide = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });
    return () => {
      onShow.remove();
      onHide.remove();
    };
  }, []);

  const webBottomInset =
    keyboardHeight > 0
      ? Math.max(0, keyboardHeight - (Platform.OS === 'android' ? 0 : insets.bottom))
      : 0;

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#FFFFFF',
        paddingBottom: webBottomInset,
      }}
    >
      <WebView
        source={{ html, baseUrl: 'https://embed.tawk.to' }}
        style={{ flex: 1 }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        thirdPartyCookiesEnabled
        sharedCookiesEnabled
        cacheEnabled
        startInLoadingState
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        setSupportMultipleWindows={false}
        javaScriptCanOpenWindowsAutomatically={false}
        keyboardDisplayRequiresUserAction={false}
        hideKeyboardAccessoryView={false}
        onLoadEnd={() => setLoading(false)}
        renderLoading={() => (
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ActivityIndicator color={branding.colors.primary} />
          </View>
        )}
      />
      {loading ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#FFFFFF',
          }}
        >
          <ActivityIndicator color={branding.colors.primary} />
        </View>
      ) : null}
    </View>
  );
}
