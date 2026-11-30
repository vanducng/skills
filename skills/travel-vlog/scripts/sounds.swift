// sounds.swift: sound events in an audio file with Apple SoundAnalysis (macOS 12+, offline, built-in classifier).
// Usage: swift sounds.swift <audio> [window_s] [min_confidence]   Prints one JSON line per event:
// {"t": start_s, "dur": window_s, "label": "laughter", "conf": 0.83}
import AVFoundation
import Foundation
import SoundAnalysis

final class Collector: NSObject, SNResultsObserving {
    let minConfidence: Double
    init(minConfidence: Double) { self.minConfidence = minConfidence }

    func request(_ request: SNRequest, didProduce result: SNResult) {
        guard let r = result as? SNClassificationResult else { return }
        let t = r.timeRange.start.seconds, dur = r.timeRange.duration.seconds
        for c in r.classifications where c.confidence >= minConfidence && c.identifier != "speech" {
            let row: [String: Any] = ["t": (t * 100).rounded() / 100, "dur": (dur * 100).rounded() / 100,
                                      "label": c.identifier, "conf": (c.confidence * 1000).rounded() / 1000]
            let data = try! JSONSerialization.data(withJSONObject: row, options: [.sortedKeys])
            print(String(data: data, encoding: .utf8)!)
        }
    }

    func request(_ request: SNRequest, didFailWithError error: Error) {
        FileHandle.standardError.write("sound analysis failed: \(error)\n".data(using: .utf8)!)
        exit(1)
    }
}

let args = CommandLine.arguments
guard args.count >= 2 else {
    FileHandle.standardError.write("usage: sounds <audio> [window_s] [min_confidence]\n".data(using: .utf8)!)
    exit(2)
}
let window = args.count > 2 ? Double(args[2]) ?? 1.5 : 1.5
let minConfidence = args.count > 3 ? Double(args[3]) ?? 0.3 : 0.3
do {
    let analyzer = try SNAudioFileAnalyzer(url: URL(fileURLWithPath: args[1]))
    let request = try SNClassifySoundRequest(classifierIdentifier: .version1)
    request.windowDuration = CMTime(seconds: window, preferredTimescale: 48000)
    request.overlapFactor = 0.5
    let collector = Collector(minConfidence: minConfidence)
    try analyzer.add(request, withObserver: collector)
    analyzer.analyze()
} catch {
    FileHandle.standardError.write("sound analysis failed: \(error)\n".data(using: .utf8)!)
    exit(1)
}
