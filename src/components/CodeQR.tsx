import qrcode from 'qrcode-generator';
import React, { useMemo } from 'react';
import { View } from 'react-native';

/**
 * Affiche un code QR sans module natif : chaque rangée est dessinée par segments
 * noirs consécutifs, ce qui garde le nombre de vues raisonnable même pour un code dense.
 */
export function CodeQR({ valeur, taille = 260 }: { valeur: string; taille?: number }) {
  const rangees = useMemo(() => {
    const qr = qrcode(0, 'L');
    qr.addData(valeur, 'Byte');
    qr.make();
    const n = qr.getModuleCount();
    const res: { debut: number; longueur: number }[][] = [];
    for (let r = 0; r < n; r++) {
      const segments: { debut: number; longueur: number }[] = [];
      let c = 0;
      while (c < n) {
        if (qr.isDark(r, c)) {
          const debut = c;
          while (c < n && qr.isDark(r, c)) c++;
          segments.push({ debut, longueur: c - debut });
        } else c++;
      }
      res.push(segments);
    }
    return { n, res };
  }, [valeur]);

  const marge = 4; // zone blanche exigée autour du code
  const module = taille / (rangees.n + marge * 2);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Code QR de la liste"
      style={{ width: taille, height: taille, backgroundColor: '#FFFFFF', padding: module * marge, alignSelf: 'center' }}
    >
      {rangees.res.map((segments, r) => (
        <View key={r} style={{ height: module, flexDirection: 'row', position: 'relative' }}>
          {segments.map((s) => (
            <View key={s.debut} style={{ position: 'absolute', left: s.debut * module, width: s.longueur * module + 0.5, height: module + 0.5, backgroundColor: '#000000' }} />
          ))}
        </View>
      ))}
    </View>
  );
}
