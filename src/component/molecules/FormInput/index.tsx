import { Fonts } from "@/utils/fonts";
import React, { memo, useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    TouchableOpacity,
    View,
} from "react-native";
import { SvgProps } from "react-native-svg";

interface iFormInput extends TextInputProps {
    title: string;
    Icon: React.FC<SvgProps>;
    error?: boolean;
    errorMessage?: string;
    isPassword?: boolean;
    EyeOpenIcon?: React.FC<SvgProps>;
    EyeClosedIcon?: React.FC<SvgProps>;
}

const MemoizedIcon = memo(
    ({ Icon, fill }: { Icon: React.FC<SvgProps>; fill: string }) => {
        return (
            <View style={styles.iconInput}>
                <Icon width={20} height={20} fill={fill} color={fill} />
            </View>
        );
    }
);

export function FormInput({
    title,
    value,
    Icon,
    error = false,
    errorMessage,
    style,
    isPassword = false,
    EyeOpenIcon,
    EyeClosedIcon,
    secureTextEntry,
    onFocus,
    onBlur,
    ...rest
}: iFormInput) {
    const [isFocused, setIsFocused] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const safeValue = typeof value === "string" ? value : "";
    const shouldHideText = isPassword ? !isPasswordVisible : Boolean(secureTextEntry);

    const getActiveColor = () => {
        if (error) return "#E53935";
        if (isFocused || safeValue.trim().length > 0) return "#FFC107";
        return "#8B8B8B";
    };

    const activeColor = getActiveColor();

    const handleFocus: NonNullable<TextInputProps["onFocus"]> = (e) => {
        setIsFocused(true);
        onFocus?.(e);
    };

    const handleBlur: NonNullable<TextInputProps["onBlur"]> = (e) => {
        setIsFocused(false);
        onBlur?.(e);
    };

    const renderEyeIcon = () => {
        if (isPasswordVisible && EyeOpenIcon) {
            return <EyeOpenIcon width={20} height={20} fill={activeColor} color={activeColor} />;
        }
        if (!isPasswordVisible && EyeClosedIcon) {
            return <EyeClosedIcon width={20} height={20} fill={activeColor} color={activeColor} />;
        }
        return (
            <Text style={[styles.eyeFallbackText, { color: activeColor }]}>
                {isPasswordVisible ? "👁" : "🙈"}
            </Text>
        );
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>
            <View style={[styles.inputWrapper, { borderColor: activeColor }]}>
                <MemoizedIcon Icon={Icon} fill={activeColor} />
                <TextInput
                    autoComplete="off"
                    value={safeValue}
                    secureTextEntry={shouldHideText}
                    style={[styles.textInput, style]}
                    placeholderTextColor="#8B8B8B"
                    autoCorrect={false}
                    spellCheck={false}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    {...rest}
                />
                {isPassword && (
                    <TouchableOpacity
                        onPress={() => setIsPasswordVisible((prev) => !prev)}
                        style={styles.eyeButton}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        activeOpacity={0.7}
                    >
                        {renderEyeIcon()}
                    </TouchableOpacity>
                )}
            </View>
            {error && errorMessage ? (
                <Text style={styles.errorText}>{errorMessage}</Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 15,
    },
    title: {
        fontSize: 12,
        fontFamily: Fonts.medium,
        marginLeft: 18,
        marginBottom: 5
    },
    inputWrapper: {
        borderWidth: 1,
        height: 50,
        borderRadius: 10,
        alignItems: "center",
        paddingHorizontal: 15,
        flexDirection: "row",
    },
    iconInput: {
        marginRight: 15,
    },
    textInput: {
        flex: 1,
        paddingVertical: 0,
        height: "100%",
    },
    errorText: {
        fontSize: 11,
        color: "#E53935",
        marginLeft: 18,
        marginTop: 4,
    },
    eyeFallbackText: {
        fontSize: 16,
    },
    eyeButton: {
        marginLeft: 10,
        justifyContent: "center",
        alignItems: "center",
    },
});