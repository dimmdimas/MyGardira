import { Card, Insentif } from "@/component/molecules";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";


export default function Home() {
    return (
        <SafeAreaView>
            <Card />

            <Insentif/>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    
})