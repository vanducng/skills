// people.swift: find people, faces, text and salient objects in still images with Apple Vision (macOS, offline,
// no model download). Usage: swift people.swift <image>...   Prints one JSON line per image:
// {"image": "...", "people": [[x, y, w, h], ...], "faces": [...], "text": [{"box": [...], "text": "..."}],
//  "objects": [...], "mouths": [{"box": [...], "wide": 0.42, "open": 0.08}]}  boxes 0-1, origin top-left.
// "wide" is the outer lips' width over the face width and "open" the inner lips' height over the face height:
// a smile widens the mouth, a laugh or a shout also opens it.
import Foundation
import Vision

func box(_ b: CGRect) -> [Double] {
    [b.minX, 1 - b.maxY, b.width, b.height].map { (Double($0) * 1000).rounded() / 1000 }
}

func boxes(_ results: [VNObservation]?, _ minConfidence: Float) -> [[Double]] {
    (results ?? []).compactMap { $0 as? VNDetectedObjectObservation }
        .filter { $0.confidence >= minConfidence }
        .map { box($0.boundingBox) }
}

for path in CommandLine.arguments.dropFirst() {
    let url = URL(fileURLWithPath: path)
    let humans = VNDetectHumanRectanglesRequest()
    humans.upperBodyOnly = false
    let faces = VNDetectFaceRectanglesRequest()
    let landmarks = VNDetectFaceLandmarksRequest()
    let text = VNRecognizeTextRequest()
    text.recognitionLevel = .fast
    text.recognitionLanguages = ["en-US", "zh-Hant"]
    let salient = VNGenerateObjectnessBasedSaliencyImageRequest()
    let handler = VNImageRequestHandler(url: url, options: [:])
    var out: [String: Any] = ["image": path]
    do {
        try handler.perform([humans, faces, text, salient, landmarks])
        out["people"] = boxes(humans.results, 0.3)
        out["faces"] = boxes(faces.results, 0.5)
        out["text"] = (text.results ?? []).filter { $0.confidence >= 0.5 }.compactMap { o -> [String: Any]? in
            guard let s = o.topCandidates(1).first?.string, s.count >= 2 else { return nil }
            return ["box": box(o.boundingBox), "text": s]
        }
        out["objects"] = (salient.results?.first?.salientObjects ?? []).map { box($0.boundingBox) }
        out["mouths"] = (landmarks.results ?? []).filter { $0.confidence >= 0.5 }.compactMap { f -> [String: Any]? in
            guard let outer = f.landmarks?.outerLips?.normalizedPoints, let inner = f.landmarks?.innerLips?.normalizedPoints,
                  !outer.isEmpty, !inner.isEmpty else { return nil }
            let wide = (outer.map { $0.x }.max()! - outer.map { $0.x }.min()!)
            let open = (inner.map { $0.y }.max()! - inner.map { $0.y }.min()!)
            return ["box": box(f.boundingBox), "wide": (Double(wide) * 1000).rounded() / 1000,
                    "open": (Double(open) * 1000).rounded() / 1000]
        }
    } catch {
        out["error"] = "\(error)"
    }
    let data = try! JSONSerialization.data(withJSONObject: out, options: [.sortedKeys])
    print(String(data: data, encoding: .utf8)!)
}
