"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster, toast } from "sonner";
import { FaArrowUp, FaArrowDown, FaEye, FaTrash, FaInfoCircle, FaSearch } from "react-icons/fa";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";
import NeumorphicNav from "@/components/neumorphic-nav";
import { useAccent } from "@/lib/accent-theme";
import { fluidSpring, snappyFluidSpring, elasticFluidSpring } from "@/lib/fluid-physics";

const stackOptions = [
    "Simple Stack",
    "Parallel Stack",
    "Circular Stack",
    "Double Ended Stack",
];

interface CodeFiles {
    c: string | null;
    java: string | null;
    python: string | null;
    javascript: string | null;
    typescript: string | null;
    csharp: string | null;
    cplusplus: string | null;
    rust: string | null;
    ruby: string | null;
    lua: string | null;
}

export default function StackVisualization() {
    const { accentInfo } = useAccent();
    const [stackInput, setStackInput] = useState<string>("");
    const [stack, setStack] = useState<number[]>([12, 45, 78, 23]);
    const [searchValue, setSearchValue] = useState<number | string>("");
    const [operationMessage, setOperationMessage] = useState<string>("Ready for stack operations.");

    const [selectedDataStructure, setSelectedDataStructure] = useState("Simple Stack");
    const [advantages, setAdvantages] = useState<string[]>([]);
    const [disadvantages, setDisadvantages] = useState<string[]>([]);
    const [algorithmImage, setAlgorithmImage] = useState<string | null>(null);
    const [codeFiles, setCodeFiles] = useState<CodeFiles>({
        c: null,
        java: null,
        python: null,
        javascript: null,
        typescript: null,
        csharp: null,
        cplusplus: null,
        rust: null,
        ruby: null,
        lua: null,
    });
    const [selectedLanguage, setSelectedLanguage] = useState<string>("");
    const codeBlockRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        const fetchDSData = async () => {
            try {
                const response = await fetch(
                    `/stack/${selectedDataStructure
                        .toLowerCase()
                        .replace(/\s+/g, "")}/info.json`
                );
                if (response.ok) {
                    const data = await response.json();
                    setAdvantages(data.advantages || []);
                    setDisadvantages(data.disadvantages || []);

                    const imageResponse = await fetch(
                        `/stack/${selectedDataStructure
                            .toLowerCase()
                            .replace(/\s+/g, "")}/${selectedDataStructure
                                .toLowerCase()
                                .replace(/\s+/g, "")}.png`
                    );
                    if (imageResponse.ok) {
                        const imageBlob = await imageResponse.blob();
                        setAlgorithmImage(URL.createObjectURL(imageBlob));
                    }

                    const languages = [
                        "c",
                        "java",
                        "py",
                        "js",
                        "ts",
                        "cs",
                        "cpp",
                        "rs",
                        "rb",
                        "lua",
                    ];
                    const codeData: CodeFiles = {
                        c: null,
                        java: null,
                        python: null,
                        javascript: null,
                        typescript: null,
                        csharp: null,
                        cplusplus: null,
                        rust: null,
                        ruby: null,
                        lua: null,
                    };
                    for (const lang of languages) {
                        const codeResponse = await fetch(
                            `/stack/${selectedDataStructure
                                .toLowerCase()
                                .replace(/\s+/g, "")}/code.${lang}`
                        );
                        if (codeResponse.ok) {
                            const codeText = await codeResponse.text();
                            switch (lang) {
                                case "c": codeData.c = codeText; break;
                                case "java": codeData.java = codeText; break;
                                case "py": codeData.python = codeText; break;
                                case "js": codeData.javascript = codeText; break;
                                case "ts": codeData.typescript = codeText; break;
                                case "cs": codeData.csharp = codeText; break;
                                case "cpp": codeData.cplusplus = codeText; break;
                                case "rs": codeData.rust = codeText; break;
                                case "rb": codeData.ruby = codeText; break;
                                case "lua": codeData.lua = codeText; break;
                                default: break;
                            }
                        }
                    }
                    setCodeFiles(codeData);
                } else {
                    setAdvantages([
                        "O(1) Constant time Push and Pop operations",
                        "Memory-efficient contiguous storage footprint",
                        "Natural fit for call frames, undo buffers, and syntax parsing"
                    ]);
                    setDisadvantages([
                        "Restricted access: cannot randomly access middle elements",
                        "Fixed stack frames can overflow if depth exceeds allocated bounds"
                    ]);
                }
            } catch (error) {
                console.error("Error fetching stack data:", error);
            }
        };

        fetchDSData();
    }, [selectedDataStructure]);

    useEffect(() => {
        if (codeBlockRef.current) {
            if (codeBlockRef.current.getAttribute("data-highlighted") === "yes") {
                codeBlockRef.current.removeAttribute("data-highlighted");
            }
            hljs.highlightElement(codeBlockRef.current);
            codeBlockRef.current.setAttribute("data-highlighted", "yes");
        }
    }, [codeFiles, selectedLanguage]);

    const copyToClipboard = () => {
        const code = codeFiles[selectedLanguage as keyof CodeFiles];
        if (code) {
            navigator.clipboard.writeText(code).then(() => {
                toast("Code copied to clipboard!");
            });
        }
    };

    const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedLanguage(e.target.value);
    };

    const performOperation = (operation: string) => {
        switch (operation) {
            case "Push":
                if (stackInput.trim()) {
                    const numbersToPush = stackInput
                        .split(/\s+/)
                        .filter(num => num.length > 0)
                        .map(num => parseFloat(num.trim()))
                        .filter(num => !isNaN(num));

                    if (numbersToPush.length === 0) {
                        toast.error("Please enter valid numeric values.");
                        return;
                    }
                    if (stack.length + numbersToPush.length > 25) {
                        toast.error("Stack limit reached (max 25 elements).");
                        return;
                    }
                    setStack(prev => [...prev, ...numbersToPush]);
                    setOperationMessage(`Pushed: [${numbersToPush.join(", ")}] to top of stack.`);
                    toast.success(`Pushed ${numbersToPush.length} element(s)`);
                    setStackInput("");
                } else {
                    if (stack.length >= 25) {
                        toast.error("Stack limit reached (max 25 elements).");
                        return;
                    }
                    const randomVal = Math.floor(Math.random() * 90) + 10;
                    setStack(prev => [...prev, randomVal]);
                    setOperationMessage(`Auto-pushed random value: ${randomVal}`);
                    toast.success(`Auto-pushed ${randomVal}`);
                }
                break;

            case "Pop":
                if (stack.length > 0) {
                    const poppedValue = stack[stack.length - 1];
                    setStack(prev => prev.slice(0, -1));
                    setOperationMessage(`Popped top element: ${poppedValue}`);
                    toast.info(`Popped ${poppedValue}`);
                } else {
                    setOperationMessage("Underflow Error: Stack is completely empty.");
                    toast.error("Stack underflow: empty");
                }
                break;

            case "Peek":
                if (stack.length > 0) {
                    const topValue = stack[stack.length - 1];
                    setOperationMessage(`Peek: Current top value is ${topValue}`);
                    toast.info(`Top value: ${topValue}`);
                } else {
                    setOperationMessage("Stack is empty; nothing to peek.");
                    toast.error("Stack is empty");
                }
                break;

            case "Clear":
                setStack([]);
                setOperationMessage("Stack has been completely cleared.");
                toast.info("Stack cleared");
                break;

            case "IsEmpty":
                setOperationMessage(stack.length === 0 ? "Stack is currently EMPTY (true)" : `Stack is NOT empty (contains ${stack.length} elements)`);
                toast.info(stack.length === 0 ? "Stack is EMPTY" : `Stack contains ${stack.length} elements`);
                break;

            case "Size":
                setOperationMessage(`Stack Size: ${stack.length} elements`);
                toast.info(`Stack Size: ${stack.length}`);
                break;

            case "Contains":
                if (!searchValue.toString().trim()) {
                    setOperationMessage("Please specify a valid numeric search target.");
                    toast.error("Search input is empty");
                    break;
                }
                const numToSearch = Number(searchValue);
                if (isNaN(numToSearch)) {
                    setOperationMessage("Please specify a valid numeric search target.");
                    toast.error("Search value must be a number");
                } else {
                    const found = stack.includes(numToSearch);
                    const index = stack.lastIndexOf(numToSearch);
                    setOperationMessage(found ? `Found value ${numToSearch} at depth ${stack.length - 1 - index} from top.` : `Value ${numToSearch} is NOT present in the stack.`);
                    if (found) {
                        toast.success(`Found ${numToSearch}`);
                    } else {
                        toast.error(`Value ${numToSearch} not found`);
                    }
                }
                break;

            default:
                break;
        }
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchValue(e.target.value);
    };

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground font-sans selection:bg-accent/30 selection:text-foreground">
            <NeumorphicNav
                currentTitle="Stack LIFO Workbench"
                category="Data Structures"
                backHref="/get-started"
            />

            <div className="flex flex-col lg:flex-row flex-1 p-3 sm:p-6 lg:p-8 gap-6 max-w-7xl mx-auto w-full">
                {/* Left Pane: Tactile Neumorphic Controls */}
                <motion.div
                    className="w-full lg:w-80 neu-card p-4 sm:p-6 rounded-2xl flex flex-col justify-between shrink-0"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={fluidSpring}
                >
                    <div className="space-y-6">
                        <div>
                            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block mb-1">
                                LIFO REGISTER
                            </span>
                            <h2 className="text-xl font-bold tracking-tight text-foreground">
                                Stack Controls
                            </h2>
                            <p className="text-xs text-muted-foreground mt-1">
                                Last-In First-Out structure with constant O(1) top access.
                            </p>
                        </div>

                        {/* Push Input */}
                        <div className="space-y-2">
                            <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                                Push Values (space-separated)
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={stackInput}
                                    onChange={(e) => setStackInput(e.target.value)}
                                    placeholder="e.g. 42 88 19"
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") performOperation("Push");
                                    }}
                                    className="flex-1 neu-inset px-3 py-2 text-foreground placeholder:text-muted-foreground rounded-xl text-xs font-medium focus:outline-none"
                                />
                                <motion.button
                                    onClick={() => performOperation("Push")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="px-3.5 py-2 neu-button-accent text-xs font-bold rounded-xl cursor-pointer shrink-0 flex items-center gap-1.5"
                                >
                                    <FaArrowUp className="w-3 h-3" /> Push
                                </motion.button>
                            </div>
                        </div>

                        {/* Action Buttons Matrix */}
                        <div className="space-y-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                                Quick Actions
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                                <motion.button
                                    onClick={() => performOperation("Pop")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2.5 px-3 neu-button text-rose-500 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                    <FaArrowDown className="w-3 h-3" /> Pop
                                </motion.button>
                                <motion.button
                                    onClick={() => performOperation("Peek")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2.5 px-3 neu-button text-sky-500 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                    <FaEye className="w-3 h-3" /> Peek
                                </motion.button>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <motion.button
                                    onClick={() => performOperation("IsEmpty")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2 px-3 neu-button text-amber-500 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                    <FaInfoCircle className="w-3 h-3" /> IsEmpty
                                </motion.button>
                                <motion.button
                                    onClick={() => performOperation("Size")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2 px-3 neu-button text-emerald-500 text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                                >
                                    <FaInfoCircle className="w-3 h-3" /> Size
                                </motion.button>
                            </div>

                            <motion.button
                                onClick={() => performOperation("Clear")}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.96 }}
                                transition={snappyFluidSpring}
                                className="w-full py-2 px-3 neu-button text-muted-foreground text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                            >
                                <FaTrash className="w-3 h-3" /> Clear Stack
                            </motion.button>
                        </div>

                        {/* Search Value */}
                        <div className="pt-2 space-y-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                                Depth Search
                            </span>
                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    value={searchValue}
                                    onChange={handleSearchChange}
                                    placeholder="Target value"
                                    className="flex-1 neu-inset px-3 py-2 text-foreground placeholder:text-muted-foreground rounded-xl text-xs font-medium focus:outline-none"
                                />
                                <motion.button
                                    onClick={() => performOperation("Contains")}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={snappyFluidSpring}
                                    className="py-2 px-3.5 neu-button text-amber-500 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1"
                                >
                                    <FaSearch className="w-3 h-3" /> Find
                                </motion.button>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Right Pane: Visualizer Canvas & Docs */}
                <motion.div
                    className="flex-1 neu-card p-4 sm:p-8 rounded-2xl flex flex-col justify-start overflow-y-auto space-y-6"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={fluidSpring}
                >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 dark:border-white/5 pb-4">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-black text-foreground">
                                {selectedDataStructure} Chamber
                            </h2>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Interactive vertical chamber exhibiting hydrodynamic spring push/pop transitions
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="neu-inset px-3.5 py-1.5 rounded-xl text-center">
                                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Depth</span>
                                <span className="text-sm font-mono font-black" style={{ color: accentInfo.hex }}>
                                    {stack.length}
                                </span>
                            </div>
                            <div className="neu-inset px-3.5 py-1.5 rounded-xl text-center">
                                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Top Value</span>
                                <span className="text-sm font-mono font-black text-foreground">
                                    {stack.length > 0 ? stack[stack.length - 1] : "None"}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Stack Chamber: Tactile Vertical Well with Fluid Springs */}
                    <div className="neu-inset p-4 sm:p-8 rounded-2xl flex flex-col items-center justify-center min-h-[380px] relative overflow-hidden">
                        {/* Background subtle hydrodynamic fluid grid */}
                        <div className="absolute inset-0 bg-radial from-accent/5 via-transparent to-transparent pointer-events-none" />

                        <div className="w-full max-w-sm flex flex-col items-center">
                            {/* Top Pointer Indicator */}
                            <div className="h-8 flex items-center justify-center mb-2">
                                {stack.length > 0 ? (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: [0, -4, 0] }}
                                        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                                        className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider neu-flat"
                                        style={{ color: accentInfo.hex }}
                                    >
                                        <FaArrowDown className="w-2.5 h-2.5" />
                                        <span>TOP POINTER</span>
                                    </motion.div>
                                ) : (
                                    <span className="text-[11px] font-bold text-muted-foreground">
                                        CHAMBER VACANT
                                    </span>
                                )}
                            </div>

                            {/* Tactile LIFO Cylinder / Chamber Well */}
                            <div className="w-full border-x-4 border-b-8 border-foreground/10 dark:border-white/10 rounded-b-2xl p-4 min-h-[220px] max-h-[360px] overflow-y-auto flex flex-col-reverse gap-2.5 neu-inset">
                                <AnimatePresence mode="popLayout">
                                    {stack.map((item, index) => {
                                        const isTop = index === stack.length - 1;
                                        return (
                                            <motion.div
                                                key={`${index}-${item}`}
                                                layout
                                                initial={{ opacity: 0, y: -40, scale: 0.8 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: -40, scale: 0.7 }}
                                                transition={elasticFluidSpring}
                                                whileHover={{ scale: 1.02 }}
                                                className={`w-full py-3 px-4 rounded-xl flex items-center justify-between font-mono transition-shadow cursor-default ${
                                                    isTop ? "neu-button-accent font-black shadow-lg" : "neu-flat font-bold text-foreground"
                                                }`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                                                        isTop ? "bg-black/20 text-white" : "neu-inset text-muted-foreground"
                                                    }`}>
                                                        #{index}
                                                    </span>
                                                    <span className="text-base sm:text-lg">
                                                        {item}
                                                    </span>
                                                </div>
                                                {isTop && (
                                                    <span className="text-[10px] uppercase font-black tracking-widest px-2 py-0.5 rounded-full bg-black/25 text-white">
                                                        TOP
                                                    </span>
                                                )}
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>

                                {stack.length === 0 && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="m-auto text-center py-10"
                                    >
                                        <p className="text-xs font-semibold text-muted-foreground">
                                            No elements present in stack.
                                        </p>
                                        <p className="text-[11px] text-muted-foreground/60 mt-1">
                                            Use Push above to insert elements with fluid spring dynamics.
                                        </p>
                                    </motion.div>
                                )}
                            </div>
                            <span className="text-[10px] font-mono tracking-widest uppercase text-muted-foreground/50 mt-2">
                                STACK BASE (RIGID STOP)
                            </span>
                        </div>
                    </div>

                    {/* Operation Status Log */}
                    <div className="neu-inset p-4 rounded-xl">
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                Operation Feedback
                            </span>
                            <span className="text-[10px] font-mono text-muted-foreground/70">LIFO Console</span>
                        </div>
                        <p className="text-xs font-mono font-medium text-foreground">
                            {operationMessage}
                        </p>
                    </div>

                    {/* Data Structure Architecture & Variant Selector */}
                    <div className="space-y-4 pt-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                Stack Variant:
                            </label>
                            <select
                                className="neu-inset px-3 py-2 text-foreground rounded-xl text-xs font-medium focus:outline-none cursor-pointer"
                                value={selectedDataStructure}
                                onChange={(e) => setSelectedDataStructure(e.target.value)}
                            >
                                {stackOptions.map((option) => (
                                    <option key={option} value={option} className="bg-background text-foreground">
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Tradeoffs: Advantages & Disadvantages */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="neu-flat p-4 rounded-xl">
                                <h3 className="text-xs font-black uppercase tracking-wider text-emerald-500 mb-2 flex items-center gap-1.5">
                                    Advantages
                                </h3>
                                <ul className="space-y-1.5 text-xs text-muted-foreground">
                                    {advantages.map((adv, i) => (
                                        <li key={i} className="flex items-start gap-1.5">
                                            <span className="text-emerald-500 font-bold">•</span>
                                            <span>{adv}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="neu-flat p-4 rounded-xl">
                                <h3 className="text-xs font-black uppercase tracking-wider text-rose-500 mb-2 flex items-center gap-1.5">
                                    Disadvantages
                                </h3>
                                <ul className="space-y-1.5 text-xs text-muted-foreground">
                                    {disadvantages.map((dis, i) => (
                                        <li key={i} className="flex items-start gap-1.5">
                                            <span className="text-rose-500 font-bold">•</span>
                                            <span>{dis}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Algorithm Image */}
                        {algorithmImage && (
                            <div className="neu-inset p-3 rounded-2xl flex justify-center">
                                <img
                                    src={algorithmImage}
                                    alt={`${selectedDataStructure} Illustration`}
                                    className="max-h-56 object-contain rounded-xl"
                                />
                            </div>
                        )}

                        {/* Source Code Inspector */}
                        <div className="neu-card p-5 rounded-2xl space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-bold text-foreground">Reference Implementation</h3>
                                    <p className="text-[11px] text-muted-foreground">Select language to inspect idiomatic stack implementation</p>
                                </div>
                                <select
                                    id="languageSelect"
                                    value={selectedLanguage}
                                    onChange={handleLanguageChange}
                                    className="neu-inset px-3 py-1.5 text-foreground rounded-xl text-xs font-medium focus:outline-none cursor-pointer"
                                >
                                    <option value="" className="bg-background text-foreground">Select Language</option>
                                    <option value="c" className="bg-background text-foreground">C</option>
                                    <option value="cplusplus" className="bg-background text-foreground">C++</option>
                                    <option value="java" className="bg-background text-foreground">Java</option>
                                    <option value="python" className="bg-background text-foreground">Python</option>
                                    <option value="javascript" className="bg-background text-foreground">JavaScript</option>
                                    <option value="typescript" className="bg-background text-foreground">TypeScript</option>
                                    <option value="csharp" className="bg-background text-foreground">C#</option>
                                    <option value="rust" className="bg-background text-foreground">Rust</option>
                                    <option value="ruby" className="bg-background text-foreground">Ruby</option>
                                    <option value="lua" className="bg-background text-foreground">Lua</option>
                                </select>
                            </div>

                            {codeFiles[selectedLanguage as keyof CodeFiles] ? (
                                <div className="space-y-3">
                                    <div className="neu-inset p-4 rounded-xl overflow-x-auto text-xs font-mono">
                                        <pre>
                                            <code ref={codeBlockRef} className={`language-${selectedLanguage}`}>
                                                {codeFiles[selectedLanguage as keyof CodeFiles]}
                                            </code>
                                        </pre>
                                    </div>
                                    <motion.button
                                        onClick={copyToClipboard}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        transition={snappyFluidSpring}
                                        className="neu-button-accent px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                                    >
                                        Copy Code
                                    </motion.button>
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground italic neu-inset p-3 rounded-xl">
                                    Select a programming language from the dropdown above to view source code.
                                </p>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>
            <Toaster position="bottom-right" />
        </div>
    );
}
