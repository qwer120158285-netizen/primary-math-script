# edge-tts 合成 + 词级时间戳导出
# 一次合成同时产出：音频 + 每个词的精确起止时间（强制对齐，无需二次对齐工具）
#
# 参数一律读环境变量：CLI 传参会把 "-5%" 当选项，中文也会因编码损坏。
#   EDGE_TEXT   要合成的一句话
#   EDGE_VOICE  音色
#   EDGE_RATE   语速
#   EDGE_OUT    音频输出路径（mp3）
#   EDGE_WORDS  词级时间戳输出路径（json）
import os
import sys
import json
import asyncio

sys.path.insert(0, r"D:\dev\ai\workspace\小学数学\.deps\pylibs")
import edge_tts


async def synth():
    comm = edge_tts.Communicate(
        os.environ["EDGE_TEXT"],
        os.environ.get("EDGE_VOICE", "zh-CN-XiaoxiaoNeural"),
        rate=os.environ.get("EDGE_RATE", "-5%"),
        pitch=os.environ.get("EDGE_PITCH", "+0Hz"),
        boundary="WordBoundary",
    )

    audio = bytearray()
    words = []

    async for chunk in comm.stream():
        t = chunk["type"]
        if t == "audio":
            audio.extend(chunk["data"])
        elif t == "WordBoundary":
            # offset / duration 单位是 100 纳秒
            words.append({
                "text": chunk["text"],
                "start": round(chunk["offset"] / 1e7, 4),
                "end": round((chunk["offset"] + chunk["duration"]) / 1e7, 4),
            })

    with open(os.environ["EDGE_OUT"], "wb") as f:
        f.write(audio)

    with open(os.environ["EDGE_WORDS"], "w", encoding="utf-8") as f:
        json.dump({"text": os.environ["EDGE_TEXT"], "words": words}, f,
                  ensure_ascii=False, indent=2)


asyncio.run(synth())