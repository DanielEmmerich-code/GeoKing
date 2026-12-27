import { useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { isPack, packIds, packs, type PackId } from './catalog';

type Grant = (id: PackId, transaction: string) => Promise<void>;
type Prices = Partial<Record<PackId, string>>;
const key = process.env.EXPO_PUBLIC_IAPKIT_PUBLISHABLE_KEY;
const native = Platform.OS === 'ios' || Platform.OS === 'android';

export function useBilling(active: boolean, grantPurchase: Grant) {
  const [prices, setPrices] = useState<Prices>({});
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState<PackId | null>(null);
  const request = useRef<((id: PackId) => Promise<void>) | null>(null);
  const buying = useRef<PackId | null>(null);
  const disconnect = useRef(Promise.resolve());
  const enabled = native && !!key?.startsWith('openiap-kit_pk_') && active;

  useEffect(() => {
    if (!enabled) return;
    let live = true;
    const cleanup: (() => void)[] = [];
    setBusy(null);
    setLoading(true);
    setPrices({});
    setNotice('');
    function result(message: string, id?: string) {
      if (!live || (id && buying.current && id !== buying.current)) return;
      buying.current = null;
      setBusy(null);
      setNotice(message);
    }

    async function connect() {
      const store = await import('expo-iap');
      await disconnect.current;
      if (!live) return;
      const flow = store.createPurchaseFlow({
        isConsumable: isPack,
        confirmWithBackend: store.confirmWithIapkit({
          apiKey: key,
          grant: async purchase => {
            if (!live || !isPack(purchase.productId) || !purchase.id || purchase.purchaseState !== 'purchased' ||
                purchase.quantity !== 1 || purchase.store !== (Platform.OS === 'ios' ? 'apple' : 'google')) {
              throw new Error('Unsupported purchase');
            }
            await grantPurchase(purchase.productId, purchase.store + ':' + purchase.id);
          },
        }),
      });
      cleanup.push(() => flow.dispose());
      cleanup.push(flow.subscribe(({ purchase, status }) => {
        if (!isPack(purchase.productId)) return;
        const pack = packs[purchase.productId];
        const unit = pack.kind === 'gold' ? 'Gold' : pack.amount === 1 ? 'Herz' : 'Herzen';
        const message = status.status === 'entitled' ? `${pack.amount} ${unit} gutgeschrieben.`
          : status.status === 'store_pending' ? 'Deine Zahlung ist noch ausstehend.'
          : status.status === 'invalid' ? 'Der Store hat diesen Kauf abgelehnt.'
          : 'Kauf noch nicht bestätigt. Bitte prüfe ihn erneut, bevor du noch einmal kaufst.';
        result(message, purchase.productId);
      }));
      function failure(error: unknown) {
        result(store.isUserCancelledError(error) ? 'Kauf abgebrochen.' : 'Kauf konnte nicht abgeschlossen werden.');
      }
      const errors = store.purchaseErrorListener(failure);
      cleanup.push(() => errors.remove());
      const connection = store.initConnection();
      cleanup.push(() => {
        disconnect.current = connection.then(() => store.endConnection()).then(() => {}, () => {});
      });
      if (!await connection) throw new Error('Store offline');
      if (!live) return;
      const recover = () => flow.recoverPurchases().catch(() => {
        if (live) setNotice('Offene Käufe konnten nicht geprüft werden.');
      });
      const listener = AppState.addEventListener('change', state => { if (state === 'active') void recover(); });
      cleanup.push(() => listener.remove());
      await recover();
      if (!live) return;
      const products = await store.fetchProducts({ skus: packIds, type: 'in-app' });
      if (!live) return;
      const next: Prices = {};
      for (const product of products ?? []) {
        if (isPack(product.id) && product.displayPrice) next[product.id] = product.displayPrice;
      }
      request.current = async id => {
        if (buying.current || !next[id]) return;
        buying.current = id;
        setBusy(id);
        setNotice('');
        try {
          await store.requestPurchase({ type: 'in-app', request: { apple: { sku: id }, google: { skus: [id] } } });
        } catch (error) {
          failure(error);
        }
      };
      setPrices(next);
    }
    connect().catch(() => {
      if (live) setNotice('Verbindung zum Store fehlgeschlagen.');
    }).finally(() => { if (live) setLoading(false); });
    return () => {
      live = false;
      request.current = null;
      buying.current = null;
      cleanup.reverse().forEach(stop => stop());
    };
  }, [enabled, grantPurchase, attempt]);

  const unavailable = !native ? 'Echtgeldkäufe sind in der Webversion nicht verfügbar.'
    : !enabled ? 'Echtgeldkäufe sind in dieser Version deaktiviert.' : '';
  return { prices, busy, loading, notice, unavailable,
    buy: (id: PackId) => { if (enabled) void request.current?.(id); },
    retry: () => { if (!buying.current) setAttempt(value => value + 1); },
  };
}

export type Billing = ReturnType<typeof useBilling>;
