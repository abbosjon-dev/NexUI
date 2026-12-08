// Jetpack Compose / Compose Multiplatform — NexUITokens.kt ni loyihaga qo'shing.
package com.example.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import dev.nexui.tokens.*

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { MaterialTheme(colorScheme = nxColorScheme(isSystemInDarkTheme())) { Screen() } }
    }
}

@Composable
fun Screen() {
    Column(Modifier.fillMaxSize().padding(NxSpacing.S6), verticalArrangement = Arrangement.spacedBy(NxSpacing.S4)) {
        Text("Salom, NexUI!", fontSize = NxFontSize.Size2xl, fontWeight = NxFontWeight.Bold)
        Button(onClick = {}, shape = RoundedCornerShape(NxRadius.Md)) { Text("Davom etish") }
    }
}
