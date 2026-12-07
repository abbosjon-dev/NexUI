"""PyQt6 / PySide6 desktop. Tokens: dist/tokens/python/nexui_tokens.py"""
import sys
from PyQt6.QtWidgets import QApplication, QLabel, QLineEdit, QPushButton, QVBoxLayout, QWidget

import nexui_tokens as nx

app = QApplication(sys.argv)
app.setStyleSheet(nx.qss(dark=False))  # dark=True — qorong'i mavzu

w = QWidget()
w.setWindowTitle("NexUI + PyQt")
layout = QVBoxLayout(w)
layout.setSpacing(int(nx.Spacing.S4))
layout.setContentsMargins(*[int(nx.Spacing.S6)] * 4)
layout.addWidget(QLabel("Salom, NexUI!"))
layout.addWidget(QLineEdit(placeholderText="Ism"))
layout.addWidget(QPushButton("Davom etish"))
w.show()
sys.exit(app.exec())

# Tkinter:  tk.Button(root, text="OK", bg=nx.Light.PRIMARY, fg=nx.Light.ON_PRIMARY)
# Kivy/Flet: nx.theme()["primary"], nx.Radius.MD ...
