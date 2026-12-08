"use strict";

const GOAL = 2 * 60 * 60 * 1000;
const DAY_COUNT = 30;
const STORAGE_KEY = "dsa-30-day-practice-planner.v1";
const DURATIONS = [10, 20, 40, 35, 15];
const VIEW_LABELS = { today: "Today", grid: "30-Day Grid", planner: "Planner", history: "History" };
const OUTCOMES = { independent: "Solved independently", hint: "Used a hint", retry: "Need to retry" };
const REFLECTION_FIELDS = {
  approach: ["Approach", "How did you solve it?"],
  complexity: ["Complexity", "Time and space complexity"],
  mistakes: ["Mistakes", "What tripped you up?"],
  notes: ["Notes", "What will you remember?"]
};

const problem = (name, slug, instructions) => [name, instructions, `https://leetcode.com/problems/${slug}/`];
const review = (title, instructions) => [title, instructions, ""];
const PLAN = [
  ["Arrays", "Indexing, iteration, and in-place updates",
    "Trace an array", "Walk through [4, 2, 7, 2]. Identify its valid indices, then trace a loop that tracks the largest element and its index.",
    "Learn array fundamentals", "Practice indexing, writing values in place, and scanning once. Compare a linear scan with a nested scan on a short array.",
    problem("Two Sum", "two-sum", "Write a nested-loop solution, then try tracking previously seen values and their indices. Test duplicates such as [3, 3] and explain the time and space tradeoff."),
    problem("Best Time to Buy and Sell Stock", "best-time-to-buy-and-sell-stock", "Track the cheapest price so far and the best profit in a single scan. Test decreasing prices and a one-element array."),
    "Explain why an index matters in Two Sum and why the running minimum must come before a sale."],
  ["Hash Maps", "Fast lookups, frequency counts, and sets",
    "Recall complements", "Redo a small Two Sum example by hand. Write the map after each number.",
    "Learn maps and sets", "Count occurrences in [2, 1, 2, 3, 1]. Compare a set membership check with a map that stores counts.",
    problem("Contains Duplicate", "contains-duplicate", "Use a set to stop on the first duplicate. Compare with sorting and checking neighbors. Include empty and all-unique examples."),
    problem("Valid Anagram", "valid-anagram", "Check lengths, then compare frequency maps. Test repeated letters and explain what changes for a larger alphabet."),
    "Record when you would choose a set over a frequency map."],
  ["Strings", "Character scans, normalization, and frequency counts",
    "Recall character counts", "Build a frequency table for 'banana' without running code. Identify which characters appear once.",
    "Learn string operations", "Trace character indexing, slicing, and case normalization. Compare repeated concatenation with collecting characters and joining.",
    problem("First Unique Character in a String", "first-unique-character-in-a-string", "Count characters, then scan in original order. Test strings where every character repeats and where the first character is unique."),
    problem("Longest Common Prefix", "longest-common-prefix", "Compare strings column by column, stopping at a mismatch or the shortest string's end. Test an empty string and one word."),
    "Write how your choices affect memory and how you handled empty strings."],
  ["Two Pointers", "Coordinate indices that move toward each other",
    "Recall string normalization", "Normalize a short phrase by hand. Identify which characters you would skip.",
    "Learn opposing pointers", "Trace pointers at both ends of a sorted array. Explain why a sum that is too small lets you advance the left pointer.",
    problem("Valid Palindrome", "valid-palindrome", "Skip non-alphanumeric characters and compare remaining characters case-insensitively. Test punctuation-only input."),
    problem("Two Sum II — Input Array Is Sorted", "two-sum-ii-input-array-is-sorted", "Use the sorted order to move one pointer after each comparison. Verify one-based output and the constant auxiliary space claim."),
    "Write the pointer movement rule and the invariant it maintains."],
  ["Sliding Window", "Reuse work across contiguous ranges",
    "Recall moving indices", "Mark two endpoints of a sorted array. Explain how they differ from the endpoints of a contiguous window.",
    "Learn fixed and variable windows", "Trace a window of size three over [1, 4, 2, 5, 3], subtracting outgoing values. Then practice shrinking a window that breaks a rule.",
    problem("Maximum Average Subarray I", "maximum-average-subarray-i", "Maintain the sum for a window of size k. Test k = 1, k equal to input length, and all-negative numbers."),
    problem("Longest Substring Without Repeating Characters", "longest-substring-without-repeating-characters", "Expand right and move left until the new character is unique. Trace 'abba' and explain why total pointer movement is linear."),
    "Record the condition that shrinks each window and what information you maintain."],
  ["Stacks", "Track the most recent unresolved item",
    "Recall an invariant", "Explain the uniqueness rule in yesterday's variable window and trace one adjustment.",
    "Learn last in, first out", "Trace pushes and pops on a stack. Walk through matching nested brackets and decide what the stack stores.",
    problem("Valid Parentheses", "valid-parentheses", "Push opening brackets and match the top on each closing bracket. Test early closing brackets and unfinished openings."),
    problem("Min Stack", "min-stack", "Keep a minimum alongside each stack entry or maintain a separate minimum stack. Test repeated minimum values and popping them."),
    "Explain the stack invariant and why each Min Stack operation can be constant time."],
  ["Review 1", "Revisit arrays, strings, windows, and stacks",
    "Recall the first six topics", "Write one clue from memory for using a hash map, two pointers, a sliding window, or a stack.",
    "Compare the patterns", "Sort your recent problems by their underlying pattern. Recreate the main invariant from memory for the two you found hardest.",
    review("Retry an unsolved problem", "Choose a problem marked for retry. Solve it from a blank editor, then explain its time and space complexity from memory."),
    review("Rework a second weak spot", "Try your hardest remaining problem or rewrite Valid Parentheses. Use a counterexample to test a wrong approach you once considered."),
    "Record which retry you can now do independently and which pattern needs a second look."],
  ["Binary Search", "Halve the search space on monotonic data",
    "Recall sorted order", "Think through why a sorted array allowed Two Sum II to rule out several candidates at once.",
    "Learn search invariants", "Trace search over [1, 3, 5, 7, 9] with an inclusive interval. Compare a found target with an insertion position.",
    problem("Binary Search", "binary-search", "Update inclusive boundaries around the midpoint. Test missing targets, endpoints, and a one-element array."),
    problem("Search Insert Position", "search-insert-position", "Return the first index whose value is at least the target, or the length. Trace targets below and above the entire array."),
    "Write the loop invariant and why every iteration makes the interval smaller."],
  ["Sorting", "Choose ordering strategies and use sorted output",
    "Recall search boundaries", "Trace Binary Search for an absent value and identify the insertion point.",
    "Learn sorting tradeoffs", "Trace insertion sort on [4, 1, 3, 1]. Compare its worst-case work with merge sort and explain stability using the duplicate values.",
    problem("Merge Sorted Array", "merge-sorted-array", "Fill the destination from the back to avoid overwriting an element you still need. Test one empty input and repeated elements."),
    problem("Sort Colors", "sort-colors", "Try a counting approach, then partition into regions of 0s, 1s, and 2s. Test why a value swapped from the end must be inspected."),
    "Document when you need a stable sort and when a specialized partition is faster."],
  ["Linked Lists", "Change links without losing the rest of a list",
    "Recall safe writes", "Explain why writing from the end avoids overwriting values in Merge Sorted Array.",
    "Learn nodes and pointers", "Draw 1 → 2 → 3 and update one link at a time. Practice saving the next node before modifying a pointer.",
    problem("Reverse Linked List", "reverse-linked-list", "Reverse with previous, current, and next pointers. Draw the list after one iteration and test empty and one-node lists."),
    problem("Merge Two Sorted Lists", "merge-two-sorted-lists", "Use a dummy head and compare the first remaining node from each list. Test lists of different lengths and duplicate values."),
    "Write what each pointer means and when a dummy node simplifies the loop."],
  ["Fast & Slow Pointers", "Detect cycles and find middle nodes",
    "Recall pointer rewiring", "Reverse a three-node list on paper and name the node you save at each step.",
    "Learn two traversal speeds", "Advance one pointer once and another twice. Trace a list with a loop and one with a null terminator.",
    problem("Middle of the Linked List", "middle-of-the-linked-list", "Return the second middle for an even-length list. Trace both even and odd lengths."),
    problem("Linked List Cycle", "linked-list-cycle", "Detect a meeting between pointers inside a cycle. Test a self-loop and a list that ends normally."),
    "Explain why the fast pointer eventually meets the slow pointer in a cycle."],
  ["Queues", "Process items in arrival order",
    "Recall stack operations", "Describe which item comes out of a stack after three pushes. Compare it with a queue.",
    "Learn queues and deques", "Trace enqueue, dequeue, and peek. Explain why repeatedly removing the first element of an array can be expensive.",
    problem("Implement Queue using Stacks", "implement-queue-using-stacks", "Use one input stack and one output stack. Move elements only when the output stack is empty and explain amortized cost."),
    problem("Number of Recent Calls", "number-of-recent-calls", "Keep timestamps within the allowed inclusive interval. Test a timestamp exactly on the lower boundary."),
    "Write the conditions for removing queue entries and explain the amortized cost."],
  ["Intervals", "Sort ranges and reason about overlap",
    "Recall sorted scans", "Explain how sorted order helped Merge Sorted Array avoid looking ahead.",
    "Learn overlap rules", "Draw disjoint, touching, and nested intervals. Decide when endpoints count as overlapping under the problem's rules.",
    problem("Merge Intervals", "merge-intervals", "Sort by start and extend the last merged end when ranges overlap. Test nested and touching intervals."),
    problem("Insert Interval", "insert-interval", "Scan before, overlapping, and after the inserted interval. Walk through insertion at either end of the collection."),
    "Record how inclusive endpoints affect each comparison and where the sorting cost comes from."],
  ["Review 2", "Revisit search, sorting, lists, queues, and intervals",
    "Recall a boundary mistake", "Choose a recent off-by-one or null-pointer mistake and reproduce the failing input on paper.",
    "Compare list and array patterns", "Explain when you would use a dummy head, an inclusive binary-search interval, or a sort-and-scan pass.",
    review("Retry a search or list problem", "Choose an unsolved search or linked-list problem. Work from a blank editor and state time and space complexity without notes."),
    review("Retry a queue or interval problem", "Pick a problem marked for retry, then add an edge case involving an empty queue or touching interval endpoints."),
    "List the boundary checks you want to remember in future timed sessions."],
  ["Binary Trees", "Represent parent-child structure and depth",
    "Recall reference links", "Draw a linked list, then draw a node with two children. Compare the possible paths from each.",
    "Learn tree vocabulary", "Label roots, leaves, height, and depth on a small tree. Define a base case for a missing node before writing recursion.",
    problem("Maximum Depth of Binary Tree", "maximum-depth-of-binary-tree", "Find the depth of both subtrees and add one. Test an empty tree and a chain of nodes."),
    problem("Same Tree", "same-tree", "Compare corresponding nodes and their children. Test trees with the same values arranged differently."),
    "State your recursive base case, return value, and worst-case call stack size."],
  ["Tree Traversals", "Visit nodes in preorder, inorder, and postorder",
    "Recall the tree base case", "Trace Maximum Depth on a root with one leaf, including the recursive calls for missing children.",
    "Learn depth-first order", "Write preorder, inorder, and postorder for a four-node tree. Identify where the visit occurs relative to both recursive calls.",
    problem("Binary Tree Inorder Traversal", "binary-tree-inorder-traversal", "Write the recursive left-node-right solution, then trace its iterative stack equivalent."),
    problem("Binary Tree Preorder Traversal", "binary-tree-preorder-traversal", "Visit root before children. If using a stack, push right first and verify the order on a lopsided tree."),
    "Explain when preorder preserves structure and how the explicit stack mirrors recursion."],
  ["Binary Search Trees", "Use ordering constraints across whole subtrees",
    "Recall inorder traversal", "Write the inorder sequence of a small tree and identify how a search tree changes that sequence.",
    "Learn ordered subtrees", "Trace searching for a value in a BST. Compare local parent comparisons with valid lower and upper bounds.",
    problem("Search in a Binary Search Tree", "search-in-a-binary-search-tree", "Iteratively choose the correct child and return the matching subtree. Test a missing value and a root match."),
    problem("Validate Binary Search Tree", "validate-binary-search-tree", "Propagate strict value bounds or check that inorder is strictly increasing. Test a deep violation that passes local comparisons."),
    "Explain why validation must preserve information from ancestors."],
  ["Heaps", "Access the next highest or lowest priority",
    "Recall tree ordering", "Compare the ordering of a BST with the weaker parent-child order of a min-heap.",
    "Learn priority queues", "Trace insertion and removal in a small binary min-heap. Explain why the root is always the minimum and log-time repair is enough.",
    problem("Last Stone Weight", "last-stone-weight", "Repeatedly remove the largest two stones and push their difference if nonzero. Test a single stone and two equally heavy ones."),
    problem("Kth Largest Element in an Array", "kth-largest-element-in-an-array", "Keep only the k largest elements in a min-heap. Trace duplicates and explain O(n log k) time."),
    "Write why a size-k heap is sufficient and when sorting is simpler."],
  ["Recursion", "Define smaller subproblems and terminating cases",
    "Recall recursive calls", "Draw the call stack for a depth-first traversal of a three-node tree.",
    "Learn recurrence and termination", "Trace a function that sums an array by index. Separate base case, smaller input, and combination of results.",
    problem("Pow(x, n)", "powx-n", "Use exponentiation by squaring. Test zero, odd and even powers, and negative exponents."),
    problem("Invert Binary Tree", "invert-binary-tree", "Swap children at each node, then recursively invert the subtrees. Trace a tree with an empty right child."),
    "Show what strictly decreases in each recursion and estimate the maximum depth."],
  ["Tree Paths", "Carry or combine state across recursive branches",
    "Recall smaller subproblems", "Explain what an inversion call returns and why the left and right subtrees are independent.",
    "Learn top-down and bottom-up state", "Trace passing a running sum downward and returning a height upward on the same small tree.",
    problem("Path Sum", "path-sum", "Subtract each node from the remaining target and check equality only at a leaf. Test negative values and an empty tree."),
    problem("Diameter of Binary Tree", "diameter-of-binary-tree", "Return subtree height while tracking the best path through any node. Test a longest path that does not include the root."),
    "State the difference between a value returned by recursion and a global best value."],
  ["Review 3", "Revisit trees, heaps, and recursion",
    "Recall traversal order", "Write three depth-first traversal orders for a small tree without looking at prior notes.",
    "Compare tree and heap invariants", "Explain how a BST search, a heap removal, and a recursive tree traversal decide what to visit next.",
    review("Retry a tree problem", "Redo an unsolved tree problem. Explain its time and auxiliary space from memory on a balanced tree and on a chain."),
    review("Retry a heap or recursion problem", "Choose a remaining retry or solve Kth Largest Element again with a size-k heap. Trace the most difficult edge case."),
    "Update your retry list with problems you can now solve without hints."],
  ["Backtracking", "Explore choices and undo them after each branch",
    "Recall recursive branches", "Draw a call tree for choosing whether to include each of two items.",
    "Learn choose, explore, undo", "Trace adding and removing a choice. Distinguish the current path from a copy saved as an answer.",
    problem("Subsets", "subsets", "Enumerate subsets by choosing or skipping each item. Include the empty subset and avoid sharing mutable answer lists."),
    problem("Permutations", "permutations", "Track which items are already on the path and undo each choice. Trace the number of answers for three items."),
    "Compare the number of recursive leaves and the cost of copying each result."],
  ["Graphs", "Represent edges and track visited vertices",
    "Recall duplicate states", "Explain why forgetting to undo a choice changes subsequent backtracking branches.",
    "Learn graph representations", "Build an adjacency list for a small undirected graph, including an isolated vertex. Compare storage with an adjacency matrix.",
    problem("Find if Path Exists in Graph", "find-if-path-exists-in-graph", "Build adjacency lists and search from the source. Mark visited vertices and test a disconnected graph."),
    problem("Clone Graph", "clone-graph", "Map each original node to a copy before traversing neighbors. Test a cycle and verify no copied edge refers to an original node."),
    "Explain how the visited set or copy map handles cycles and why the traversal is O(V + E)."],
  ["Breadth-First Search", "Visit by layers and find unweighted shortest paths",
    "Recall the queue invariant", "Trace which item exits first after adding three neighbors to a queue.",
    "Learn layer-by-layer search", "Trace distances from a source in an unweighted graph. Mark vertices when enqueued so each is discovered at most once.",
    problem("Binary Tree Level Order Traversal", "binary-tree-level-order-traversal", "Process the current queue length as one layer. Test empty and unbalanced trees."),
    problem("Rotting Oranges", "rotting-oranges", "Start from every rotten orange at once and process one layer per minute. Test isolated fresh oranges and no fresh oranges."),
    "Explain why the first BFS visit gives the shortest unweighted distance."],
  ["Depth-First Search", "Explore a branch before returning to alternatives",
    "Recall traversal difference", "Compare the visiting order of DFS and BFS on one branching graph.",
    "Learn grid neighbors", "Draw four-directional neighbors in a grid. Trace termination on out-of-bounds and already visited cells.",
    problem("Number of Islands", "number-of-islands", "Start DFS from each unvisited land cell. Test disconnected regions, touching diagonals, and all water."),
    problem("Max Area of Island", "max-area-of-island", "Return or accumulate the size of each connected component. Consider the space cost of recursion on a long narrow island."),
    "Write what is visited, when it is marked, and how the grid dimensions determine runtime."],
  ["Dynamic Programming I", "Find repeated subproblems and cache their answers",
    "Recall a recursive tree", "Draw the branching for a two-choice step and circle repeated states.",
    "Learn state and transitions", "Derive the number of ways to climb n stairs from smaller values. Compare memoized recursion, tabulation, and rolling state.",
    problem("Climbing Stairs", "climbing-stairs", "Define the meaning and base cases of dp[i]. Implement tabulation and then reduce it to constant space."),
    problem("House Robber", "house-robber", "Choose between skipping a house and robbing it with the best result two houses earlier. Test a single house and alternating large values."),
    "Write the state, recurrence, base cases, and evaluation order for both problems."],
  ["Dynamic Programming II", "Build answers over choices and grid states",
    "Recall a recurrence", "Recreate the House Robber recurrence from memory, then trace it on [2, 7, 9, 3, 1].",
    "Learn minimum and counting states", "Distinguish counting ways from minimizing cost. Trace why each grid state can be computed from already processed neighbors.",
    problem("Unique Paths", "unique-paths", "Count paths from the cell above and the cell to the left. Test one-row and one-column grids, then try one-row storage."),
    problem("Coin Change", "coin-change", "Compute the minimum count using all valid previous amounts. Represent unreachable amounts and test amount zero and an impossible amount."),
    "Explain what each DP entry represents and how the evaluation order avoids uninitialized states."],
  ["Mixed Practice I", "Choose patterns from constraints under time pressure",
    "Recall pattern clues", "List clues for prefix sums, binary search, heaps, and graph traversal without naming a solution.",
    "Plan before coding", "Spend five minutes per candidate approach estimating runtime from constraints. Identify edge cases before committing to a solution.",
    problem("Subarray Sum Equals K", "subarray-sum-equals-k", "Try prefix sums and a map of prior prefix frequencies. Test negative numbers and explain why a variable window fails on them."),
    problem("K Closest Points to Origin", "k-closest-points-to-origin", "Use squared distances and a size-k heap or sorting. Check ties and compare the time and space tradeoffs."),
    "Record which clues led to the right pattern and how long you spent before coding."],
  ["Mixed Practice II", "Combine traversal, dependencies, and optimization",
    "Recall graph cycle handling", "Draw a directed cycle and trace why a plain visited flag cannot always distinguish a back edge.",
    "Review recognition strategies", "Compare in-degree processing with DFS states for directed graphs. Review how a minimum-so-far state simplifies a DP transition.",
    problem("Course Schedule", "course-schedule", "Use topological processing or DFS with three states to identify a cycle. Test disconnected prerequisites and an independent course."),
    problem("Min Cost Climbing Stairs", "min-cost-climbing-stairs", "Define the cheapest cost to reach each step and allow either starting step. Explain the rolling-state implementation."),
    "Write how you verified correctness and which pattern you would revisit before an interview."],
  ["Final Review", "Consolidate patterns and retry your hardest problems",
    "Recall all major patterns", "From memory, list the patterns used in this challenge and one input clue for each.",
    "Build a decision checklist", "Choose four patterns you confuse. Give each a representative problem, an invariant, and its expected time and space complexity.",
    review("Retry your hardest unsolved problem", "Pick a problem from the retry list. Recreate the approach without notes and explain its time and space complexity from memory."),
    review("Run a timed mixed retry", "Choose a different unsolved problem or a weak pattern. Code it in a blank editor, test three edge cases, and update its outcome."),
    "Summarize your strongest patterns, recurring mistakes, and which problems to practice in the next cycle."]
];

const ICONS = {
  code: "M8 6 2 12l6 6m8-12 6 6-6 6m-2-15-4 18",
  home: "M2.5 10.5 12 3l9.5 7.5M5 9v11h5v-6h4v6h5V9",
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  sliders: "M4 4h16M4 12h16M4 20h16M8 2v4m8 4v4m-7 4v4",
  history: "M3 12a9 9 0 1 0 2.5-6.3L3 8m0-5v5h5m4-1v5l3 2",
  shield: "M12 2 4 5v6c0 5.2 3.3 8.2 8 11 4.7-2.8 8-5.8 8-11V5z M9 12l2 2 4-4",
  calendar: "M4 5h16v15H4z M4 9h16M8 3v4m8-4v4m-8 6h2m4 0h2m-8 3h2",
  "chevron-right": "m9 5 7 7-7 7",
  "chevron-down": "m5 9 7 7 7-7",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  up: "m5 14 7-7 7 7",
  down: "m5 10 7 7 7-7",
  timer: "M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 4v4l2.5 1.5M9 2h6m4 4 1.5-1.5",
  clock: "M12 2.8a9.2 9.2 0 1 0 0 18.4 9.2 9.2 0 0 0 0-18.4Zm0 4.7v5l4 2",
  list: "M9 6h11M9 12h11M9 18h11M3.5 6h1m-1 6h1m-1 6h1",
  edit: "m4 16-1 5 5-1L20.5 7.5l-4-4L4 16Zm10.5-10 4 4",
  check: "m4.5 12 4.5 4.5 10-10",
  target: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 5h.01",
  play: "M8 4.5v15l12-7.5z",
  pause: "M8 5v14m8-14v14",
  stop: "M6 6h12v12H6z",
  dot: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  notes: "M5 3h14v14l-4 4H5zm10 18v-4h4M8 8h8m-8 4h8m-8 4h4",
  external: "M13 4h7v7m0-7-9 9m7 0v7H4V6h7",
  plus: "M12 5v14M5 12h14",
  close: "m6 6 12 12M18 6 6 18",
  missed: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-3 6 6 6m0-6-6 6",
  flag: "M5 21V4m0 1c6-5 8 4 15 0v10c-7 4-9-5-15 0",
  folder: "M3 6h6l2 2h10v12H3z",
  repeat: "M5 8h14l-3-3m3 3-3 3m3 5H5l3-3m-3 3 3 3"
};

const main = document.querySelector("#main");
const dialog = document.querySelector("#task-editor");
const form = document.querySelector("#task-form");
const announce = document.querySelector("#announcement");
const storageMessage = document.querySelector("#storage-message");
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const icon = name => `<span data-icon="${name}" aria-hidden="true"></span>`;

function drawIcons(root = document) {
  for (const holder of root.querySelectorAll("[data-icon]:empty")) {
    const path = ICONS[holder.dataset.icon];
    if (!path) continue;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 48;
    const context = canvas.getContext("2d");
    context.scale(2, 2);
    context.strokeStyle = getComputedStyle(holder).color;
    context.lineWidth = 1.7;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.stroke(new Path2D(path));
    holder.append(canvas);
  }
}

const dateKey = (date = new Date()) => [
  date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")
].join("-");
const localDate = (key, hours = 0) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day, hours);
};
const dateAt = (key, offset) => {
  const date = localDate(key, 12);
  date.setDate(date.getDate() + offset);
  return dateKey(date);
};
const dateOrdinal = key => {
  const [year, month, day] = key.split("-").map(Number);
  return Date.UTC(year, month - 1, day) / 86400000;
};
const dayIndex = (cycle, key) => dateOrdinal(key) - dateOrdinal(cycle.start);
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const longDate = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" });
const fullDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const formatDate = (key, formatter = shortDate) => formatter.format(localDate(key, 12));
const cycleDates = cycle => `${formatDate(cycle.start, fullDate)} – ${formatDate(dateAt(cycle.start, 29), fullDate)}`;
const pad = value => String(value).padStart(2, "0");

function timeText(milliseconds, round = Math.floor) {
  const seconds = round(Math.max(0, milliseconds) / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(":");
}

function clockText(minutes) {
  const hours = Math.floor(minutes / 60) % 24;
  return `${hours % 12 || 12}:${pad(minutes % 60)} ${hours < 12 ? "AM" : "PM"}`;
}

function timeRange(start, end) {
  const offset = Math.floor(end / 1440);
  return `${clockText(start)} – ${clockText(end)}${offset ? ` (+${offset} ${offset === 1 ? "day" : "days"})` : ""}`;
}

function minutesFromTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function makeTask(id, duration, title, instructions, link = "") {
  return { id, duration, title, instructions, link, checked: false, outcome: "", approach: "", complexity: "", mistakes: "", notes: "" };
}

function topicFor(cycle, date) {
  return cycle.days[date]?.topic ?? PLAN[dayIndex(cycle, date)];
}

function newDay(cycle, date) {
  const [, , recallTitle, recall, studyTitle, study, first, second, reflect] = topicFor(cycle, date);
  const tasks = [[recallTitle, recall], [studyTitle, study], first, second, ["Reflect & take notes", reflect]];
  return {
    recorded: 0,
    start: "",
    notes: "",
    tasks: tasks.map((task, index) => makeTask(`task-${index + 1}`, DURATIONS[index], ...task))
  };
}

function getDay(cycle, date) {
  return cycle.days[date] ?? newDay(cycle, date);
}

function editDay(date) {
  return state.cycle.days[date] ??= newDay(state.cycle, date);
}

const newCycle = start => ({ start, days: {} });
const newState = () => ({ settings: { start: "19:00" }, cycle: newCycle(dateKey()), timer: null, archives: [] });

let storedText;
let state = readState() ?? newState();
let view = currentView();
let plannerDate;
let gridDate;
let historyDate;
let archiveStart;
let expandedTask;
let editing;

function reportStorage(message) {
  storageMessage.textContent = message;
  storageMessage.hidden = false;
}

function readState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored || stored === storedText) return null;
    const data = JSON.parse(stored);
    if (!data?.cycle?.start || !data.settings?.start || !Array.isArray(data.archives)) {
      throw new Error("Invalid planner data");
    }
    storedText = stored;
    return data;
  } catch {
    reportStorage("Saved planner data could not be read. Browser storage may be unavailable.");
    return null;
  }
}

function saveState() {
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, serialized);
    storedText = serialized;
    storageMessage.hidden = true;
  } catch {
    reportStorage("Changes are available in this tab. The browser could not save them to this device.");
  }
}

function currentView() {
  const name = location.hash.slice(1);
  return Object.hasOwn(VIEW_LABELS, name) ? name : "today";
}

function isInActiveCycle(date) {
  return Boolean(date && dayIndex(state.cycle, date) >= 0 && dayIndex(state.cycle, date) < DAY_COUNT);
}

function liveElapsed(timer, now) {
  if (timer?.status !== "running") return 0;
  const day = getDay(state.cycle, timer.date);
  const midnight = localDate(dateAt(timer.date, 1)).getTime();
  const stop = Math.min(now, midnight, timer.startedAt + GOAL - day.recorded);
  return Math.max(0, stop - timer.startedAt);
}

function recordedFor(cycle, date, now = Date.now()) {
  const day = getDay(cycle, date);
  const timer = state.timer;
  const elapsed = cycle === state.cycle && timer?.date === date ? liveElapsed(timer, now) : 0;
  return Math.min(GOAL, day.recorded + elapsed);
}

function stopRunning(now) {
  const timer = state.timer;
  if (timer?.status !== "running") return;
  editDay(timer.date).recorded += liveElapsed(timer, now);
}

function timerShouldStop(now) {
  const timer = state.timer;
  return timer && (
    dateKey(new Date(now)) !== timer.date || recordedFor(state.cycle, timer.date, now) >= GOAL
  );
}

function archiveCycle(cycle) {
  const days = {};
  for (let index = 0; index < DAY_COUNT; index++) {
    const date = dateAt(cycle.start, index);
    days[date] = { ...getDay(cycle, date), topic: topicFor(cycle, date).slice(0, 2) };
  }
  state.archives.push({ start: cycle.start, days, defaultStart: state.settings.start });
}

function advance(now) {
  const today = dateKey(new Date(now));
  let changed = false;
  if (timerShouldStop(now)) {
    const finishedDate = state.timer.date;
    stopRunning(now);
    state.timer = null;
    changed = true;
    if (getDay(state.cycle, finishedDate).recorded >= GOAL) {
      announce.textContent = completionMessage(state.cycle, finishedDate);
    }
  }
  while (dayIndex(state.cycle, today) >= DAY_COUNT) {
    if (!state.archives.some(cycle => cycle.start === state.cycle.start)) archiveCycle(state.cycle);
    state.cycle = newCycle(dateAt(state.cycle.start, DAY_COUNT));
    changed = true;
  }
  return changed;
}

// Serialize writes across tabs where Web Locks are available. The latest saved state
// is read inside the lock, so a pending action cannot settle an older timer twice.
function changeState(update, { redraw = true, initialize = false } = {}) {
  const commit = () => {
    state = readState() ?? state;
    const now = Date.now();
    const advanced = advance(now);
    const changed = update?.(now);
    if (advanced || changed || (initialize && !storedText)) saveState();
    if (redraw || advanced) render();
  };
  if (!navigator.locks) {
    commit();
    return;
  }
  // file: is supported in modern browsers, but some browser modes restrict locks.
  let entered = false;
  navigator.locks.request(STORAGE_KEY, () => {
    entered = true;
    commit();
  }).catch(error => {
    if (entered) throw error;
    commit();
  });
}

function startTimer(taskId) {
  changeState(now => {
    const today = dateKey(new Date(now));
    if (!isInActiveCycle(today) || recordedFor(state.cycle, today, now) >= GOAL) return false;
    if (state.timer?.status === "running") {
      state.timer.taskId = taskId;
    } else {
      state.timer = { date: today, status: "running", startedAt: now, taskId };
    }
    return true;
  });
}

function pauseTimer() {
  changeState(now => {
    if (state.timer?.status !== "running") return false;
    stopRunning(now);
    state.timer.status = "paused";
    state.timer.startedAt = null;
    return true;
  });
}

function resumeTimer() {
  changeState(now => {
    if (state.timer?.status !== "paused") return false;
    state.timer.status = "running";
    state.timer.startedAt = now;
    return true;
  });
}

function endTimer() {
  changeState(now => {
    if (!state.timer) return false;
    stopRunning(now);
    state.timer = null;
    return true;
  });
}

function completionMessage(cycle, date) {
  return `Two hours complete. Day ${dayIndex(cycle, date) + 1} checked!`;
}

function completionCount(cycle) {
  return Object.values(cycle.days).filter(day => day.recorded >= GOAL).length;
}

const STATUSES = {
  completed: ["Completed", "check"],
  current: ["In progress", "clock"],
  missed: ["Missed", "missed"],
  upcoming: ["Upcoming", "calendar"]
};

function dayStatus(cycle, date, now) {
  if (recordedFor(cycle, date, now) >= GOAL) return "completed";
  if (cycle !== state.cycle) return "missed";
  const today = dateKey(new Date(now));
  return date === today ? "current" : date < today ? "missed" : "upcoming";
}

function statusTag(status) {
  const [label, symbol] = STATUSES[status];
  return `<span class="status-tag ${status}">${icon(symbol)}${label}</span>`;
}

function getSchedule(cycle, day) {
  const start = minutesFromTime(day.start || cycle.defaultStart || state.settings.start);
  let end = start;
  const tasks = day.tasks.map(task => {
    const range = timeRange(end, end + task.duration);
    end += task.duration;
    return { task, range };
  });
  return { start, end, tasks, minutes: end - start };
}

function safeLink(link) {
  try {
    const parsed = new URL(link);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}

function taskLink(task) {
  const href = safeLink(task.link);
  return href ? `<a class="text-button accent" href="${esc(href)}" target="_blank" rel="noopener noreferrer"
    aria-label="Open problem for ${esc(task.title)} in a new tab">Open problem ${icon("external")}</a>` : "";
}

function sectionTitle(symbol, title, details = "") {
  return `<div class="section-title">${icon(symbol).replace('data-icon', 'class="section-icon" data-icon')}
    <div><h2>${title}</h2>${details ? `<p>${details}</p>` : ""}</div></div>`;
}

function iconButton(action, symbol, title, extra = "") {
  return `<button type="button" class="icon-button" data-action="${action}" aria-label="${esc(title)}" title="${esc(title)}" ${extra}>${icon(symbol)}</button>`;
}

function actionButton(action, symbol, label, className = "button", extra = "") {
  return `<button type="button" class="${className}" data-action="${action}" ${extra}>${icon(symbol)}${label}</button>`;
}

function pageHeader(title, subtitle, lead = "", side = "") {
  return `<header class="page-header"><div>${lead}<h1>${title}</h1><p>${subtitle}</p></div>${side}</header>`;
}

function planDifference(minutes) {
  const difference = minutes - 120;
  return difference ? `${Math.abs(difference)} min ${difference > 0 ? "above" : "below"} the 120-min plan` : "120-min plan";
}

function renderSidebar(completed) {
  document.querySelector("#sidebar-progress").innerHTML = `
    <div class="sidebar-progress-title">${icon("target")} Challenge progress</div>
    <strong>${completed} <span>/ 30 days</span></strong>
    <progress class="progress-track" max="30" value="${completed}" aria-label="Challenge days completed">${completed} of 30</progress>`;
}

function renderTimer(day, date, now) {
  const recorded = recordedFor(state.cycle, date, now);
  const complete = recorded >= GOAL;
  const timer = state.timer;
  const active = timer?.status;
  const mode = complete ? "complete" : active || (recorded > 0 ? "saved" : "ready");
  const label = { complete: "Complete", running: "Running", paused: "Paused", saved: "Saved", ready: "Ready" }[mode];
  const focus = day.tasks.find(task => task.id === timer?.taskId);
  const primary = active === "running"
    ? actionButton("pause", "pause", "Pause", "button primary", 'data-focus="timer-primary"')
    : active === "paused"
      ? actionButton("resume", "play", "Resume", "button primary", 'data-focus="timer-primary"')
      : actionButton("start", "play", "Start Timer", "button primary", `data-focus="timer-primary" ${complete ? "disabled" : ""}`);
  return `<section class="card timer-card" aria-label="Practice timer">
    <div class="card-header">
      ${sectionTitle("timer", "Practice timer", "Daily goal · 2 hours")}
      <span class="timer-status ${mode}">${label}</span>
    </div>
    <div class="timer-body">
      <div class="dial" id="dial" style="--dial-progress: ${Math.max(.35, recorded / GOAL * 100)}%">
        <div class="dial-inner">
          ${icon(complete ? "check" : "clock")}
          <output class="timer-time" id="recorded" aria-label="Practice recorded today" aria-live="off">${timeText(recorded)}</output>
          <span class="timer-caption">Recorded today</span>
        </div>
      </div>
      <p class="remaining"><strong id="remaining">${timeText(GOAL - recorded, Math.ceil)}</strong> remaining</p>
      ${focus ? `<p class="focus-task">Current task · <strong>${esc(focus.title)}</strong></p>` : ""}
    </div>
    <div class="timer-actions">
      ${primary}
      ${actionButton("end", "stop", "End Session", "button", `data-focus="timer-end" ${active ? "" : "disabled"}`)}
    </div>
    <p class="timer-foot ${complete ? "success" : ""}">${complete ? completionMessage(state.cycle, date) : "Practice any time today. Sessions add up."}</p>
  </section>`;
}

function field(label, name, value, placeholder, options = {}) {
  const id = esc(name);
  const hint = placeholder ? ` placeholder="${esc(placeholder)}"` : "";
  return `<label class="field ${options.wide ? "field-wide" : ""}">${label}
    ${options.multiline
      ? `<textarea name="${id}" data-focus="${id}" rows="${options.rows || 2}"${hint} ${options.attributes || ""}>${esc(value)}</textarea>`
      : `<input name="${id}" data-focus="${id}" type="${options.type || "text"}" value="${esc(value)}"${hint} ${options.attributes || ""}>`}
  </label>`;
}

function taskFields(task, date) {
  const attrs = `data-date="${date}" data-task="${esc(task.id)}"`;
  const options = Object.entries(OUTCOMES).map(([value, label]) =>
    `<option value="${value}" ${task.outcome === value ? "selected" : ""}>${label}</option>`).join("");
  return `<div class="field-grid">
    <label class="field field-wide">Problem outcome
      <select name="outcome" data-action="outcome" data-focus="outcome" ${attrs}>
        <option value="">Choose an outcome</option>${options}
      </select>
    </label>
    ${Object.entries(REFLECTION_FIELDS).map(([name, [label, placeholder]]) =>
      field(label, name, task[name], placeholder, {
        multiline: true, attributes: `data-action="task-field" ${attrs}`
      })).join("")}
  </div>`;
}

function taskDetail(task, date, isToday, complete) {
  const timer = state.timer;
  const runningHere = timer?.status === "running" && timer.taskId === task.id;
  const taskControl = runningHere ? "Timer on this task" : timer?.status === "running" ? "Switch timer to this task" :
    timer?.status === "paused" ? "Resume on this task" : "Start task timer";
  return `<div id="detail-${esc(task.id)}" class="task-detail">
    <p>${esc(task.instructions)}</p>
    <div class="task-detail-actions">
      ${taskLink(task)}
      ${isToday ? actionButton("task-timer", "play", taskControl, "button",
        `data-task="${esc(task.id)}" data-focus="task-timer" ${complete || runningHere ? "disabled" : ""}`) : ""}
    </div>
    ${taskFields(task, date)}
  </div>`;
}

function taskList(schedule, date, planner = false) {
  const today = date === dateKey();
  const complete = today && recordedFor(state.cycle, date) >= GOAL;
  if (!schedule.tasks.length) return `<p class="empty">There are no tasks scheduled for this day.</p>`;
  const rows = schedule.tasks.map(({ task, range }, index) => {
    const id = esc(task.id);
    const attrs = `data-task="${id}" data-date="${date}"`;
    const open = expandedTask === task.id;
    const downDisabled = index === schedule.tasks.length - 1;
    return `<li class="task ${open ? "open" : ""}">
      <div class="task-row">
        <input id="check-${id}" class="task-check" type="checkbox" ${task.checked ? "checked" : ""}
          data-action="check-task" data-focus="check-${id}" ${attrs}>
        <label class="task-summary" for="check-${id}">
          <span class="task-title">${esc(task.title)}</span>
          <span class="task-time">${range}</span>
        </label>
        <span class="minutes">${task.duration} min</span>
        ${planner ? `<div class="planner-reorder">
          ${iconButton("move-up", "up", `Move ${task.title} up`, `${attrs} data-focus="up-${id}" ${index === 0 ? "disabled" : ""}`)}
          ${iconButton("move-down", "down", `Move ${task.title} down`, `${attrs} data-focus="down-${id}" ${downDisabled ? "disabled" : ""}`)}
          ${iconButton("edit-task", "edit", `Edit ${task.title}`, `${attrs} data-focus="edit-${id}"`)}
        </div>` : ""}
        ${iconButton("expand-task", "chevron-down", `${open ? "Hide" : "Show"} details for ${task.title}`,
          `${attrs} data-focus="expand-${id}" aria-expanded="${open}"${open ? ` aria-controls="detail-${id}"` : ""}`)}
      </div>
      ${open ? taskDetail(task, date, today, complete) : ""}
    </li>`;
  });
  return `<ol class="task-list">${rows.join("")}</ol>`;
}

function notesPanel(day, date) {
  return `<section class="card notes-card stacked-card">
    ${sectionTitle("notes", "Practice notes", "Saved with this calendar day")}
    ${field("Daily notes", "daily-notes", day.notes, "What clicked today? What should you revisit?", {
      multiline: true, rows: 3, attributes: `data-action="daily-notes" data-date="${date}"`
    })}
  </section>`;
}

function checklistFoot(schedule) {
  const checked = schedule.tasks.filter(({ task }) => task.checked).length;
  const count = schedule.tasks.length;
  return `<div class="checklist-foot">
    <span>${icon("check")} ${checked} of ${count} tasks checked</span>
    <span class="${schedule.minutes === 120 ? "" : "plan-difference"}">${icon("clock")} ${planDifference(schedule.minutes)}</span>
  </div>`;
}

function renderToday(date, now, completed) {
  const cycle = state.cycle;
  const index = dayIndex(cycle, date);
  const day = getDay(cycle, date);
  const schedule = getSchedule(cycle, day);
  const [topic, description] = topicFor(cycle, date);
  const windowCard = `<div class="window-card">
    <span class="section-icon" data-icon="clock" aria-hidden="true"></span>
    <div><small>Practice window</small><strong>${timeRange(schedule.start, schedule.end)}</strong></div>
    ${iconButton("open-planner", "edit", "Edit today’s practice window", `data-date="${date}"`)}
  </div>`;
  const segments = Array.from({ length: DAY_COUNT }, (_, position) => {
    const dayDate = dateAt(cycle.start, position);
    return `<span class="segment ${dayStatus(cycle, dayDate, now)}"
      title="Day ${position + 1} · ${STATUSES[dayStatus(cycle, dayDate, now)][0]}"></span>`;
  }).join("");
  return `
    ${pageHeader("Today’s practice", `<strong>${topic}</strong><span class="topic-separator">·</span>${description}`,
      `<span class="day-label">${icon("flag")} Day ${index + 1} of 30</span>`, windowCard)}
    <div class="dashboard">
      ${renderTimer(day, date, now)}
      <section class="card checklist-card" aria-label="Today's checklist">
        <div class="card-header">
          ${sectionTitle("list", "Today’s checklist", `${schedule.tasks.length} tasks · ${schedule.minutes} min planned`)}
          ${actionButton("open-planner", "edit", "Edit plan", "text-button", `data-date="${date}"`)}
        </div>
        ${taskList(schedule, date)}
        ${checklistFoot(schedule)}
      </section>
    </div>
    <section class="card challenge-card stacked-card">
      <div class="card-header">
        ${sectionTitle("target", "Challenge progress", `${completed} of 30 days completed`)}
        <a class="text-button accent" href="#grid">View grid ${icon("arrow")}</a>
      </div>
      <div class="segmented" aria-hidden="true">${segments}</div>
    </section>
    ${notesPanel(day, date)}`;
}

function tile(cycle, date, index, now, selected, history) {
  const status = dayStatus(cycle, date, now);
  const [label, symbol] = STATUSES[status];
  const [topic] = topicFor(cycle, date);
  const key = `${history ? "history" : "grid"}-${date}`;
  return `<li class="day-tile ${status} ${selected ? "selected" : ""}">
    <input class="day-check" type="checkbox" disabled ${status === "completed" ? "checked" : ""}
      aria-label="Day ${index + 1}, ${formatDate(date, fullDate)}, ${label}, read-only">
    <button type="button" data-action="${history ? "history-day" : "grid-day"}" data-date="${date}" data-focus="${key}"
      aria-expanded="${selected}" ${selected ? 'aria-controls="day-detail"' : ""}>
      <span class="tile-number">Day ${index + 1}</span>
      <time class="tile-date" datetime="${date}">${formatDate(date)}</time>
      <span class="tile-topic">${topic}</span>
      <span class="tile-status">${icon(symbol)}${label}</span>
    </button>
  </li>`;
}

function dayGrid(cycle, now, selected, history = false) {
  return `<ol class="day-grid" aria-label="${history ? "Archived challenge" : "Current challenge"} days">
    ${Array.from({ length: DAY_COUNT }, (_, index) => {
      const date = dateAt(cycle.start, index);
      return tile(cycle, date, index, now, selected === date, history);
    }).join("")}
  </ol>`;
}

function stats(...items) {
  return `<div class="stat-row">${items.map(([label, value, style = "", id = ""]) => `
    <div class="stat"><span>${label}</span><strong class="${style}" ${id ? `id="${id}"` : ""}>${value}</strong></div>`).join("")}</div>`;
}

function archiveTasks(schedule) {
  if (!schedule.tasks.length) return '<p class="section-copy">No tasks were scheduled for this day.</p>';
  return `<div class="archive-task-list">${schedule.tasks.map(({ task, range }) => `
    <details class="archive-task">
      <summary>${esc(task.title)} <small>${task.checked ? "Checked" : "Unchecked"} · ${task.duration} min</small></summary>
      <p>${range}</p><p>${esc(task.instructions)}</p>
      ${taskLink(task)}
      ${task.outcome ? `<p><strong>Outcome</strong> ${OUTCOMES[task.outcome]}</p>` : ""}
      ${Object.entries(REFLECTION_FIELDS).map(([name, [label]]) =>
        task[name] ? `<p><strong>${label}</strong> ${esc(task[name])}</p>` : "").join("")}
    </details>`).join("")}</div>`;
}

function dayDetails(cycle, date, now, archived = false) {
  const day = getDay(cycle, date);
  const schedule = getSchedule(cycle, day);
  const [topic, description] = topicFor(cycle, date);
  const recorded = recordedFor(cycle, date, now);
  const isToday = !archived && date === dateKey(new Date(now));
  return `<section class="day-detail" id="day-detail" tabindex="-1" aria-labelledby="day-detail-title">
    <div class="card-header">
      <div>
        <h3 id="day-detail-title">Day ${dayIndex(cycle, date) + 1} · ${topic}</h3>
        <p class="section-copy">${formatDate(date, longDate)} · ${description}</p>
      </div>
      ${iconButton(archived ? "close-history-day" : "close-grid-day", "close", "Close day details", `data-date="${date}"`)}
    </div>
    <div>${statusTag(dayStatus(cycle, date, now))}</div>
    ${stats(["Recorded", timeText(recorded), "", isToday ? "detail-recorded" : ""],
      [archived || date < dateKey(new Date(now)) ? "Short of goal" : "Remaining", timeText(GOAL - recorded, Math.ceil), "", isToday ? "detail-remaining" : ""],
      ["Planned", `${schedule.minutes} min`])}
    <p class="section-copy">Practice window · ${timeRange(schedule.start, schedule.end)}</p>
    ${archived ? `<div><h3>Daily notes</h3><p class="archived-notes">${esc(day.notes) || "No daily notes."}</p></div>
      <div><h3>Original checklist</h3>${archiveTasks(schedule)}</div>`
      : `<div>${actionButton("open-planner", "list", "Open day in Planner", "button", `data-date="${date}"`)}</div>`}
  </section>`;
}

function renderGrid(date, now, completed) {
  const cycle = state.cycle;
  const day = dayIndex(cycle, date) + 1;
  const remaining = GOAL - recordedFor(cycle, date, now);
  return `${pageHeader("30-Day Grid", cycleDates(cycle))}
    <section class="card">
      ${sectionTitle("grid", "Challenge calendar", "Each day checks off after two recorded hours.")}
      ${stats(["Days completed", `${completed} of 30`, "positive"],
        ["Current day", `Day ${day} of 30`], ["Remaining today", timeText(remaining, Math.ceil), "", "grid-remaining"])}
      <div class="legend" aria-label="Day statuses">${Object.keys(STATUSES).map(statusTag).join("")}</div>
      ${dayGrid(cycle, now, gridDate)}
      ${gridDate ? dayDetails(cycle, gridDate, now) : ""}
    </section>`;
}

function reviewPanel(cycle) {
  const items = Object.entries(cycle.days).sort(([first], [second]) => first.localeCompare(second))
    .flatMap(([date, day]) => day.tasks.filter(task => task.outcome === "retry").map(task => `
      <li class="review-item">
        <div><strong>${esc(task.title)}</strong><small>Day ${dayIndex(cycle, date) + 1} · ${formatDate(date)}</small></div>
        ${actionButton("open-review", "arrow", "Open", "text-button accent", `data-date="${date}" data-task="${esc(task.id)}" aria-label="Review ${esc(task.title)}"`)}
      </li>`));
  return `<section class="card stacked-card">
    ${sectionTitle("repeat", "Review list", "Problems marked for retry in this challenge")}
    ${items.length ? `<ul class="review-list">${items.join("")}</ul>` : '<p class="empty">Mark a problem “Need to retry” to save it here.</p>'}
  </section>`;
}

function renderPlanner(today) {
  const cycle = state.cycle;
  const date = plannerDate || today;
  const day = getDay(cycle, date);
  const schedule = getSchedule(cycle, day);
  const [topic, description] = topicFor(cycle, date);
  const options = Array.from({ length: DAY_COUNT }, (_, index) => {
    const key = dateAt(cycle.start, index);
    return `<option value="${key}" ${date === key ? "selected" : ""}>Day ${index + 1} · ${formatDate(key)} · ${topicFor(cycle, key)[0]}</option>`;
  }).join("");
  return `${pageHeader("Planner", "Set practice hours and customize the checklist for any day.")}
    <div class="planner-columns">
      <div>
        <section class="card planner-settings">
          ${sectionTitle("sliders", "Schedule settings")}
          <div class="setting-fields">
            ${field("Default start time", "default-start", state.settings.start, "", { type: "time", attributes: 'data-action="default-start" required' })}
            <p class="help">Used for every day without an override.</p>
          </div>
          <div class="setting-fields setting-group">
            <label class="field">Practice day
              <select data-action="planner-date" data-focus="planner-date">${options}</select>
            </label>
            ${field("Start time for this day", "day-start", day.start || state.settings.start, "", {
              type: "time", attributes: `data-action="day-start" data-date="${date}"${day.start ? "" : ' aria-describedby="default-time-help"'}`
            })}
            ${day.start ? actionButton("clear-start", "history", "Use default for this day", "text-button", `data-date="${date}"`) :
              '<p id="default-time-help" class="help">Using the default start time. Change it here to override only this day.</p>'}
          </div>
        </section>
        ${reviewPanel(cycle)}
      </div>
      <div>
        <section class="card checklist-card">
          <div class="card-header">
            ${sectionTitle("list", esc(topic), esc(description))}
            ${actionButton("add-task", "plus", "Add task", "button primary", `data-date="${date}" data-focus="add-task"`)}
          </div>
          <p class="planner-window"><strong>${timeRange(schedule.start, schedule.end)}</strong> · ${schedule.minutes} min planned</p>
          ${taskList(schedule, date, true)}
          ${checklistFoot(schedule)}
        </section>
        ${notesPanel(day, date)}
      </div>
    </div>`;
}

function renderHistory(now) {
  const header = pageHeader("History", "Review past challenge cycles and their original practice logs.");
  if (!state.archives.length) {
    return `${header}<section class="card history-empty">
      ${sectionTitle("folder", "No archived challenges yet", "Your first cycle will appear here after Day 30 ends.")}
    </section>`;
  }
  const cycles = [...state.archives].reverse();
  const selected = cycles.find(cycle => cycle.start === archiveStart);
  return `${header}
    <section class="card">
      ${sectionTitle("history", "Archived challenges", `${cycles.length} saved ${cycles.length === 1 ? "cycle" : "cycles"}`)}
      <div class="archive-list">${cycles.map(cycle => {
        const open = cycle === selected;
        return `<button type="button" class="archive-cycle" data-action="archive" data-date="${cycle.start}"
          data-focus="archive-${cycle.start}" aria-expanded="${open}" ${open ? 'aria-controls="archive-calendar"' : ""}>
          <span><strong>${cycleDates(cycle)}</strong><small>${completionCount(cycle)} of 30 days completed</small></span>
          ${icon("chevron-down")}
        </button>`;
      }).join("")}</div>
    </section>
    ${selected ? archiveView(selected, now) : ""}`;
}

function archiveView(cycle, now) {
  const complete = completionCount(cycle);
  const elapsed = Object.values(cycle.days).reduce((total, day) => total + day.recorded, 0);
  return `<section class="card stacked-card" id="archive-calendar" tabindex="-1">
    ${sectionTitle("grid", cycleDates(cycle), complete === DAY_COUNT ? "Perfect challenge" : "Archived challenge")}
    ${stats(["Completed", complete, "positive"], ["Missed", DAY_COUNT - complete, "negative"], ["Recorded", timeText(elapsed)])}
    ${dayGrid(cycle, now, historyDate, true)}
    ${historyDate ? dayDetails(cycle, historyDate, now, true) : ""}
  </section>`;
}

let renderedDate;
let transitionPending = false;

function render() {
  const active = document.activeElement;
  const focusKey = main.contains(active) ? active.dataset.focus : null;
  const selection = focusKey && active.matches("textarea, input[type=text]")
    ? [active.selectionStart, active.selectionEnd, active.selectionDirection]
    : null;
  const now = Date.now();
  const today = dateKey(new Date(now));
  const date = isInActiveCycle(today) ? today : state.cycle.start;

  renderedDate = today;
  if (!isInActiveCycle(plannerDate)) plannerDate = undefined;
  if (!isInActiveCycle(gridDate)) gridDate = undefined;
  document.querySelector("#current-view").textContent = VIEW_LABELS[view];
  const dateLabel = document.querySelector("#header-date");
  dateLabel.dateTime = today;
  dateLabel.textContent = formatDate(today, longDate);
  for (const nav of document.querySelectorAll(".navigation a")) {
    const current = nav.dataset.view === view;
    if (nav.hasAttribute("aria-current") === current) continue;
    if (current) nav.setAttribute("aria-current", "page");
    else nav.removeAttribute("aria-current");
    nav.querySelector("[data-icon]").replaceChildren();
  }

  const completed = completionCount(state.cycle);
  renderSidebar(completed);
  main.innerHTML = {
    today: () => renderToday(date, now, completed),
    grid: () => renderGrid(date, now, completed),
    planner: () => renderPlanner(date),
    history: () => renderHistory(now)
  }[view]();
  drawIcons();

  if (focusKey) {
    const target = main.querySelector(`[data-focus="${CSS.escape(focusKey)}"]`);
    if (target && !target.disabled) {
      target.focus({ preventScroll: true });
      if (selection) target.setSelectionRange(...selection);
    } else if (focusKey === "timer-end") {
      main.querySelector('[data-focus="timer-primary"]:enabled')?.focus({ preventScroll: true });
    } else if (target?.disabled && /^(up|down)-/.test(focusKey)) {
      target.closest(".planner-reorder")?.querySelector("button:enabled")?.focus({ preventScroll: true });
    }
  }
}

function updateReadouts(now) {
  const today = dateKey(new Date(now));
  if (!isInActiveCycle(today)) return;
  const recorded = recordedFor(state.cycle, today, now);
  const recordedText = timeText(recorded);
  const remainingText = timeText(GOAL - recorded, Math.ceil);
  for (const [id, value] of [
    ["recorded", recordedText], ["remaining", remainingText], ["grid-remaining", remainingText],
    ["detail-recorded", recordedText], ["detail-remaining", remainingText]
  ]) {
    const node = document.getElementById(id);
    if (node && node.textContent !== value) node.textContent = value;
  }
  document.querySelector("#dial")?.style.setProperty("--dial-progress", `${Math.max(.35, recorded / GOAL * 100)}%`);
}

function pulse() {
  if (transitionPending) return;
  const now = Date.now();
  if (timerShouldStop(now) || dateKey(new Date(now)) !== renderedDate) {
    transitionPending = true;
    changeState(() => {
      transitionPending = false;
      return false;
    });
  } else {
    updateReadouts(now);
  }
}

function openPlanner(date, task) {
  plannerDate = date;
  expandedTask = task;
  if (view === "planner") {
    render();
    if (task) main.querySelector(`[data-focus="expand-${CSS.escape(task)}"]`)?.focus();
  } else location.hash = "planner";
}

function manageTask(date, id) {
  const task = id ? getDay(state.cycle, date).tasks.find(item => item.id === id) : undefined;
  if (id && !task) return;
  editing = { date, id };
  form.innerHTML = `
    <div class="dialog-heading">
      <h2 id="editor-title">${task ? "Edit task" : "Add task"}</h2>
      ${iconButton("cancel-edit", "close", "Close task editor")}
    </div>
    ${field("Task name", "title", task?.title, "Name the task", { attributes: "required maxlength=160 autofocus" })}
    ${field("Duration in minutes", "duration", task?.duration ?? 15, "", { type: "number", attributes: "required min=1 step=1" })}
    ${field("Instructions", "instructions", task?.instructions, "Describe what to practice", { multiline: true, rows: 4 })}
    ${field("Problem link (optional)", "link", task?.link, "https://", { type: "url" })}
    <div class="dialog-footer">
      ${task ? actionButton("delete-task", "close", "Delete task", "button danger") : ""}
      <div><button type="button" class="button" data-action="cancel-edit">Cancel</button>
        <button type="submit" class="button primary">Save task</button></div>
    </div>`;
  drawIcons(form);
  dialog.showModal();
}

function saveTask(event) {
  event.preventDefault();
  const { date, id } = editing;
  const fields = new FormData(form);
  const title = fields.get("title").trim();
  const duration = Number(fields.get("duration"));
  const instructions = fields.get("instructions").trim();
  const rawLink = fields.get("link").trim();
  const link = safeLink(rawLink);
  const validation = [
    ["title", title ? "" : "Enter a task name."],
    ["duration", Number.isSafeInteger(duration) && duration > 0 ? "" : "Enter a positive whole number of minutes."],
    ["link", rawLink && !link ? "Enter a link that starts with https:// or http://." : ""]
  ];
  for (const [name, message] of validation) {
    if (!message) continue;
    form.elements[name].setCustomValidity(message);
    form.elements[name].reportValidity();
    return;
  }

  dialog.close();
  changeState(() => {
    if (!isInActiveCycle(date)) return false;
    const tasks = editDay(date).tasks;
    if (id) {
      const task = tasks.find(item => item.id === id);
      if (!task) return false;
      Object.assign(task, { title, duration, instructions, link });
    } else {
      const newId = globalThis.crypto?.randomUUID?.() ?? `task-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      tasks.push(makeTask(newId, duration, title, instructions, link));
    }
    return true;
  });
}

function deleteTask() {
  const { date, id } = editing;
  dialog.close();
  changeState(() => {
    if (!isInActiveCycle(date)) return false;
    const day = editDay(date);
    day.tasks = day.tasks.filter(task => task.id !== id);
    if (state.timer?.date === date && state.timer.taskId === id) state.timer.taskId = undefined;
    if (expandedTask === id) expandedTask = undefined;
    return true;
  });
}

function moveTask(date, id, direction) {
  changeState(() => {
    if (!isInActiveCycle(date)) return false;
    const tasks = editDay(date).tasks;
    const index = tasks.findIndex(task => task.id === id);
    const destination = index + direction;
    if (index < 0 || destination < 0 || destination >= tasks.length) return false;
    [tasks[index], tasks[destination]] = [tasks[destination], tasks[index]];
    return true;
  });
}

function showDay(date, archived) {
  if (archived) historyDate = historyDate === date ? undefined : date;
  else gridDate = gridDate === date ? undefined : date;
  render();
  main.querySelector("#day-detail")?.focus();
}

function closeDay(date, archived) {
  if (archived) historyDate = undefined;
  else gridDate = undefined;
  render();
  main.querySelector(`[data-focus="${archived ? "history" : "grid"}-${date}"]`)?.focus();
}

main.addEventListener("click", event => {
  const target = event.target.closest("button[data-action]");
  if (!target) return;
  const { action, date, task } = target.dataset;
  switch (action) {
    case "start": startTimer(); break;
    case "task-timer": startTimer(task); break;
    case "pause": pauseTimer(); break;
    case "resume": resumeTimer(); break;
    case "end": endTimer(); break;
    case "open-planner": openPlanner(date); break;
    case "open-review": openPlanner(date, task); break;
    case "expand-task":
      expandedTask = expandedTask === task ? undefined : task;
      render();
      break;
    case "add-task":
    case "edit-task": manageTask(date, task); break;
    case "move-up": moveTask(date, task, -1); break;
    case "move-down": moveTask(date, task, 1); break;
    case "clear-start":
      changeState(() => {
        if (!isInActiveCycle(date)) return false;
        editDay(date).start = "";
        return true;
      });
      break;
    case "grid-day": showDay(date, false); break;
    case "history-day": showDay(date, true); break;
    case "close-grid-day": closeDay(date, false); break;
    case "close-history-day": closeDay(date, true); break;
    case "archive":
      archiveStart = archiveStart === date ? undefined : date;
      historyDate = undefined;
      render();
      main.querySelector("#archive-calendar")?.focus();
      break;
  }
});

function editTaskValue(date, id, name, value, redraw = true) {
  changeState(() => {
    if (!isInActiveCycle(date)) return false;
    const task = editDay(date).tasks.find(item => item.id === id);
    if (!task) return false;
    task[name] = value;
    return true;
  }, { redraw });
}

main.addEventListener("change", event => {
  const input = event.target;
  const { action, date, task } = input.dataset;
  const { value } = input;
  if (action === "check-task") editTaskValue(date, task, "checked", input.checked);
  if (action === "outcome") editTaskValue(date, task, "outcome", value);
  if (action === "planner-date") {
    plannerDate = value;
    expandedTask = undefined;
    render();
  }
  if (action === "default-start" || action === "day-start") {
    if (value && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return;
    changeState(() => {
      if (action === "default-start") {
        if (!value) return false;
        state.settings.start = value;
      } else {
        if (!isInActiveCycle(date)) return false;
        editDay(date).start = value;
      }
      return true;
    });
  }
});

main.addEventListener("input", event => {
  const { dataset, value, name } = event.target;
  const { action, date, task } = dataset;
  if (action === "task-field") editTaskValue(date, task, name, value, false);
  if (action === "daily-notes") {
    changeState(() => {
      if (!isInActiveCycle(date)) return false;
      editDay(date).notes = value;
      return true;
    }, { redraw: false });
  }
});

form.addEventListener("submit", saveTask);
form.addEventListener("input", event => event.target.setCustomValidity?.(""));
form.addEventListener("click", event => {
  const action = event.target.closest("button[data-action]")?.dataset.action;
  if (action === "cancel-edit") dialog.close();
  if (action === "delete-task") deleteTask();
});

document.querySelector(".skip").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
});
window.addEventListener("hashchange", () => {
  const next = currentView();
  if (!(next === "planner" && view !== "planner" && plannerDate)) expandedTask = undefined;
  view = next;
  render();
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
});
window.addEventListener("storage", event => {
  if (event.key !== STORAGE_KEY) return;
  changeState();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) changeState();
});
window.addEventListener("focus", () => changeState());

changeState(undefined, { initialize: true });
window.setInterval(pulse, 200);
