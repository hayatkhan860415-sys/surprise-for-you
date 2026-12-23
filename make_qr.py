"""python make_qr.py https://your-link  ->  my_qr.png"""
import sys, cv2, numpy as np
url = sys.argv[1]
p = cv2.QRCodeEncoder_Params(); p.correction_level = cv2.QRCODE_ENCODER_CORRECT_LEVEL_H
q = cv2.QRCodeEncoder_create(p).encode(url)
q = cv2.resize(q, None, fx=16, fy=16, interpolation=cv2.INTER_NEAREST)
q = cv2.copyMakeBorder(q, 70, 70, 70, 70, cv2.BORDER_CONSTANT, value=255)
cv2.imwrite("my_qr.png", q)
print("Saved my_qr.png")
