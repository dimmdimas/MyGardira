import { View } from "react-native";

interface iGap {
    height?: number,
    width?: number,
    
}
export function Gap({ height, width  }: iGap) {
    return <View style={{height: height, width: width}}>
    </View>
}
