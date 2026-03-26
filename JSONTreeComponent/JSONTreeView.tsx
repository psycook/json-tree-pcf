import * as React from 'react';
import {
    FluentProvider,
    Tree,
    TreeItem,
    TreeItemLayout,
    Text,
    Badge,
    Button,
    tokens,
    makeStyles,
    webLightTheme,
} from '@fluentui/react-components';

export interface IJsonTreeViewProps {
    jsonString?: string | null;
    width?: number;
    height?: number;
}

type JsonPrimitive = string | number | boolean | null;
type JsonValue = JsonPrimitive | JsonObject | JsonArray;
interface JsonObject { [key: string]: JsonValue }
type JsonArray = JsonValue[];

const useStyles = makeStyles({
    container: {
        padding: '8px',
        fontFamily: tokens.fontFamilyMonospace,
        fontSize: tokens.fontSizeBase200,
    },
    key: {
        color: tokens.colorPaletteBlueForeground2,
        fontWeight: tokens.fontWeightSemibold,
        fontFamily: tokens.fontFamilyMonospace,
    },
    strValue: {
        color: tokens.colorPaletteGreenForeground2,
        fontFamily: tokens.fontFamilyMonospace,
    },
    numValue: {
        color: tokens.colorPaletteMarigoldForeground2,
        fontFamily: tokens.fontFamilyMonospace,
    },
    boolValue: {
        color: tokens.colorPalettePurpleForeground2,
        fontFamily: tokens.fontFamilyMonospace,
    },
    nullValue: {
        color: tokens.colorNeutralForeground3,
        fontStyle: 'italic',
        fontFamily: tokens.fontFamilyMonospace,
    },
    typeHint: {
        color: tokens.colorNeutralForeground3,
        fontFamily: tokens.fontFamilyMonospace,
    },
    emptyKey: {
        color: tokens.colorNeutralForeground3,
        fontWeight: tokens.fontWeightRegular,
        fontFamily: tokens.fontFamilyMonospace,
    },
    emptyTypeHint: {
        color: tokens.colorNeutralForeground4,
        fontStyle: 'italic',
        fontFamily: tokens.fontFamilyMonospace,
    },
    emptyIcon: {
        color: tokens.colorNeutralForeground4,
        fontFamily: tokens.fontFamilyMonospace,
        fontSize: tokens.fontSizeBase200,
        lineHeight: '1',
    },
    error: {
        color: tokens.colorPaletteRedForeground1,
        padding: '8px',
        fontFamily: tokens.fontFamilyMonospace,
        fontSize: tokens.fontSizeBase200,
    },
    empty: {
        color: tokens.colorNeutralForeground3,
        fontStyle: 'italic',
        padding: '8px',
    },
    toolbar: {
        display: 'flex',
        gap: '4px',
        paddingBottom: '4px',
        borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
        marginBottom: '4px',
    },
});

const collectBranchPaths = (value: JsonValue, path: string): string[] => {
    if (value === null || typeof value !== 'object') return [];
    const isArray = Array.isArray(value);
    const entries: [string, JsonValue][] = isArray
        ? (value as JsonValue[]).map((v, i) => [String(i), v])
        : Object.entries(value);
    return [path, ...entries.flatMap(([k, v]) => collectBranchPaths(v, `${path}.${k}`))];
};

interface JsonNodeProps {
    nodeKey: string | null;
    value: JsonValue;
    path: string;
}

const JsonNode: React.FC<JsonNodeProps> = ({ nodeKey, value, path }) => {
    const styles = useStyles();

    const renderKey = (className?: string) =>
        nodeKey !== null ? <Text className={className ?? styles.key}>{nodeKey}:&nbsp;</Text> : null;

    if (value === null) {
        return (
            <TreeItem itemType="leaf" value={path}>
                <TreeItemLayout>{renderKey()}<Text className={styles.nullValue}>null</Text></TreeItemLayout>
            </TreeItem>
        );
    }

    if (typeof value === 'string') {
        return (
            <TreeItem itemType="leaf" value={path}>
                <TreeItemLayout>{renderKey()}<Text className={styles.strValue}>&quot;{value}&quot;</Text></TreeItemLayout>
            </TreeItem>
        );
    }

    if (typeof value === 'number') {
        return (
            <TreeItem itemType="leaf" value={path}>
                <TreeItemLayout>{renderKey()}<Text className={styles.numValue}>{value}</Text></TreeItemLayout>
            </TreeItem>
        );
    }

    if (typeof value === 'boolean') {
        return (
            <TreeItem itemType="leaf" value={path}>
                <TreeItemLayout>{renderKey()}<Text className={styles.boolValue}>{String(value)}</Text></TreeItemLayout>
            </TreeItem>
        );
    }

    const isArray = Array.isArray(value);
    const entries: [string, JsonValue][] = isArray
        ? value.map((v, i) => [String(i), v])
        : Object.entries(value);

    if (entries.length === 0) {
        return (
            <TreeItem itemType="leaf" value={path}>
                <TreeItemLayout
                    iconBefore={<Text className={styles.emptyIcon}>–</Text>}
                    aside={
                        <Badge appearance="filled" size="small" color="subtle">0</Badge>
                    }
                >
                    {renderKey(styles.emptyKey)}
                    <Text className={styles.emptyTypeHint}>{isArray ? '[ ]' : '{ }'}</Text>
                </TreeItemLayout>
            </TreeItem>
        );
    }

    return (
        <TreeItem itemType="branch" value={path}>
            <TreeItemLayout
                aside={
                    <Badge appearance="filled" size="small" color="informative">
                        {entries.length}
                    </Badge>
                }
            >
                {renderKey()}
                <Text className={styles.typeHint}>{isArray ? '[ ]' : '{ }'}</Text>
            </TreeItemLayout>
            <Tree>
                {entries.map(([k, v]) => (
                    <JsonNode
                        key={`${path}.${k}`}
                        nodeKey={isArray ? `[${k}]` : k}
                        value={v}
                        path={`${path}.${k}`}
                    />
                ))}
            </Tree>
        </TreeItem>
    );
};

export const JsonTreeView: React.FC<IJsonTreeViewProps> = ({ jsonString, width, height }) => {
    const styles = useStyles();
    const [openItems, setOpenItems] = React.useState<Set<string>>(new Set(['root']));

    const parsed = React.useMemo<JsonValue | Error | null>(() => {
        if (!jsonString || jsonString.trim() === '') return null;
        try {
            return JSON.parse(jsonString) as JsonValue;
        } catch (e) {
            return e as Error;
        }
    }, [jsonString]);

    const allBranchPaths = React.useMemo<string[]>(() => {
        if (!parsed || parsed instanceof Error) return ['root'];
        return collectBranchPaths(parsed, 'root');
    }, [parsed]);

    // Reset open state when JSON changes
    React.useEffect(() => {
        setOpenItems(new Set(['root']));
    }, [jsonString]);

    const wrapperStyle: React.CSSProperties = {
        width: width && width > 0 ? `${width}px` : '100%',
        height: height && height > 0 ? `${height}px` : '100%',
        overflowY: 'auto',
        overflowX: 'hidden',
        boxSizing: 'border-box',
    };

    const renderContent = () => {
        if (!parsed) {
            return <div className={styles.empty}>No JSON data provided</div>;
        }

        if (parsed instanceof Error) {
            return (
                <div className={styles.error}>
                    Invalid JSON: {parsed.message}
                </div>
            );
        }

        return (
            <div className={styles.container}>
                <div className={styles.toolbar}>
                    <Button
                        size="small"
                        appearance="subtle"
                        onClick={() => setOpenItems(new Set(allBranchPaths))}
                    >
                        Expand all
                    </Button>
                    <Button
                        size="small"
                        appearance="subtle"
                        onClick={() => setOpenItems(new Set())}
                    >
                        Collapse all
                    </Button>
                </div>
                <Tree
                    aria-label="JSON Tree"
                    openItems={openItems}
                    onOpenChange={(_, data) => setOpenItems(new Set(data.openItems as Iterable<string>))}
                >
                    <JsonNode nodeKey={null} value={parsed} path="root" />
                </Tree>
            </div>
        );
    };

    // Outer div is the scroll/size boundary — a plain element so nothing
    // in FluentProvider's CSS can interfere with overflow containment.
    // FluentProvider sits inside purely for theme provision.
    return (
        <div style={wrapperStyle}>
            <FluentProvider theme={webLightTheme}>
                {renderContent()}
            </FluentProvider>
        </div>
    );
};
