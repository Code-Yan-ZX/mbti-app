import os
import base64
import json
import requests
import fitz  # PyMuPDF
import sys
from typing import List

# 从环境变量读取配置（没有的话用默认值）
LLM_SERVER = os.getenv("LLM_SERVER", "http://61.172.169.173:10886/v1")
LLM_API_KEY = os.getenv("LLM_API_KEY", "xxx")
LLM_MODEL_NAME = os.getenv("LLM_MODEL_NAME", "zcj-vl3")


def pdf_page_to_image_bytes(pdf_path: str, dpi: int = 200) -> List[bytes]:
    """
    把 PDF 的每一页渲染成 PNG 图片的二进制数据列表。
    """
    doc = fitz.open(pdf_path)
    images = []
    for page_index in range(len(doc)):
        page = doc.load_page(page_index)
        # matrix 用于控制分辨率，dpi 越高越清晰也越慢
        zoom = dpi / 72  # 72 是 PDF 默认 dpi
        mat = fitz.Matrix(zoom, zoom)
        pix = page.get_pixmap(matrix=mat, alpha=False)
        img_bytes = pix.tobytes("png")
        images.append(img_bytes)
    doc.close()
    return images


def call_llm_ocr(image_bytes: bytes, page_index: int) -> str:
    """
    调用多模态大模型，对单张图片做 OCR，返回文字。
    按 OpenAI /v1/chat/completions 兼容格式构造请求。
    """
    # 图片转 base64
    b64_image = base64.b64encode(image_bytes).decode("utf-8")

    url = f"{LLM_SERVER}/chat/completions"
    headers = {
        "Authorization": f"Bearer {LLM_API_KEY}",
        "Content-Type": "application/json",
    }

    prompt = (
        f"这是一份 MBTI 结果分析 PDF 的第 {page_index + 1} 页图片。"
        f"请你提取图片中所有可见的文字内容（尤其是每一种 MBTI 类型的标题和描述），"
        f"保持原有顺序和层级结构。"
        f"只输出提取后的纯文本，不要额外解释。"
    )

    payload = {
        "model": LLM_MODEL_NAME,
        "messages": [
            {
                "role": "system",
                "content": "你是一个专业的 OCR 助手，负责从图片中准确、完整地提取文字。",
            },
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/png;base64,{b64_image}"
                        },
                    },
                ],
            },
        ],
        "temperature": 0.0,
    }

    resp = requests.post(url, headers=headers, data=json.dumps(payload), timeout=600)
    resp.raise_for_status()
    data = resp.json()

    # 根据 OpenAI 兼容结构解析
    try:
        content = data["choices"][0]["message"]["content"]
    except (KeyError, IndexError) as e:
        raise RuntimeError(f"LLM 返回格式异常: {data}") from e

    return content


def extract_pdf_text_via_llm(pdf_path: str, output_txt_path: str = "mbti_extracted.txt"):
    """
    主流程：
    1. PDF 每页 -> 图片
    2. 每张图片走一遍 LLM OCR
    3. 把结果写入 txt 文件
    """
    print(f"[INFO] 读取 PDF: {pdf_path}")
    images = pdf_page_to_image_bytes(pdf_path)
    print(f"[INFO] 共 {len(images)} 页，将依次调用大模型 OCR...")

    all_results = []

    for i, img_bytes in enumerate(images):
        print(f"[INFO] 正在处理第 {i+1} 页...")
        try:
            text = call_llm_ocr(img_bytes, i)
        except Exception as e:
            print(f"[ERROR] 第 {i+1} 页处理失败: {e}")
            text = f"<< 第 {i+1} 页 OCR 失败: {e} >>"
        all_results.append(f"===== 第 {i+1} 页 =====\n{text}\n\n")

    full_text = "\n".join(all_results)

    with open(output_txt_path, "w", encoding="utf-8") as f:
        f.write(full_text)

    print(f"[DONE] 已将提取结果保存到: {output_txt_path}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("用法: python extract_mbti_pdf.py <mbti结果分析.pdf> [输出文件名]")
        sys.exit(1)

    pdf_file = sys.argv[1]
    if len(sys.argv) >= 3:
        out_file = sys.argv[2]
    else:
        out_file = "mbti_extracted.txt"

    extract_pdf_text_via_llm(pdf_file, out_file)
