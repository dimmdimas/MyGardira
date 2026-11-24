import { StyleSheet, Text, TouchableOpacity } from "react-native";
interface iButton {
    title: string,
    onPress: () => void,
    color: '#1B998B' | '#C42847'
}
export function Button({ title, onPress, color }: iButton) {
    return <TouchableOpacity onPress={onPress} style={[styles.container, {backgroundColor: color}]}>
        <Text style={styles.title}>{title}</Text>
    </TouchableOpacity>
}

const styles = StyleSheet.create({
    container: {
    borderRadius: 10,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 11
    },
    
    title:{ 
    fontSize: 12,
    fontWeight: '300',
    color: '#ffffff'
    }
})