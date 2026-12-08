// Flutter (Android, iOS, Web, Windows, macOS, Linux)
// 1) npx nexui tokens -p flutter -o lib/theme   (yoki dist/tokens/flutter/nexui_tokens.dart ni nusxalang)
import 'package:flutter/material.dart';
import 'theme/tokens/flutter/nexui_tokens.dart';

void main() => runApp(const App());

class App extends StatelessWidget {
  const App({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
        theme: NxTheme.light(),
        darkTheme: NxTheme.dark(),
        home: Scaffold(
          body: Padding(
            padding: const EdgeInsets.all(NxSpacing.s6),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Text('Salom, NexUI!', style: TextStyle(fontSize: NxFontSize.size2xl, fontWeight: NxFontWeight.bold)),
              const SizedBox(height: NxSpacing.s4),
              FilledButton(onPressed: () {}, child: const Text('Davom etish')),
              const SizedBox(height: NxSpacing.s4),
              Container(
                padding: const EdgeInsets.all(NxSpacing.s4),
                decoration: BoxDecoration(color: NxColors.success50, borderRadius: BorderRadius.circular(NxRadius.md)),
                child: const Text('Muvaffaqiyatli!', style: TextStyle(color: NxColors.success700)),
              ),
            ]),
          ),
        ),
      );
}
