export var AnimationPriority;
(function (AnimationPriority) {
    AnimationPriority[AnimationPriority["BACKGROUND"] = 0] = "BACKGROUND";
    AnimationPriority[AnimationPriority["IDLE"] = 10] = "IDLE";
    AnimationPriority[AnimationPriority["GESTURE"] = 20] = "GESTURE";
    AnimationPriority[AnimationPriority["EMOTION"] = 30] = "EMOTION";
    AnimationPriority[AnimationPriority["SPEECH"] = 40] = "SPEECH";
    AnimationPriority[AnimationPriority["SAFETY"] = 90] = "SAFETY";
    AnimationPriority[AnimationPriority["SYSTEM"] = 100] = "SYSTEM";
})(AnimationPriority || (AnimationPriority = {}));
