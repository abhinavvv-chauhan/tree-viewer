import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Panel,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import CustomNode from './CustomNode';
import SearchBar from './SearchBar';
import TreeControls from './TreeControls';
import initialTreeData from '../data/treeData';
import {
  flattenTree,
  getCollapsibleNodeIds,
  countDescendants,
  addChildNode,
  removeNode,
  renameNode,
} from '../utils/treeUtils';
import { getLayoutedElements } from '../utils/layoutEngine';
import './TreeFlow.css';

const nodeTypes = { treeNode: CustomNode };

function getMaxDepth(nodes) {
  return nodes.reduce((max, node) => Math.max(max, node.data.depth || 0), 0);
}

function getTotalNodeCount(tree) {
  return 1 + countDescendants(tree);
}

const TreeFlow = () => {
  // Tree data is now mutable state (for add/remove/rename)
  const [treeData, setTreeData] = useState(initialTreeData);
  const [collapsedNodes, setCollapsedNodes] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');

  const totalNodeCount = useMemo(() => getTotalNodeCount(treeData), [treeData]);

  // ---- Collapse/Expand handlers ----
  const handleToggleCollapse = useCallback((nodeId) => {
    setCollapsedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  }, []);

  const handleExpandAll = useCallback(() => {
    setCollapsedNodes(new Set());
  }, []);

  const handleCollapseAll = useCallback(() => {
    const collapsible = getCollapsibleNodeIds(treeData);
    setCollapsedNodes(new Set(collapsible));
  }, [treeData]);

  // ---- Tree mutation handlers ----
  const handleAddChild = useCallback((parentId) => {
    setTreeData((prev) => addChildNode(prev, parentId));
    // Auto-expand parent so the new child is visible
    setCollapsedNodes((prev) => {
      if (prev.has(parentId)) {
        const next = new Set(prev);
        next.delete(parentId);
        return next;
      }
      return prev;
    });
  }, []);

  const handleDeleteNode = useCallback((nodeId) => {
    setTreeData((prev) => removeNode(prev, nodeId));
    // Clean up collapsed state for removed node
    setCollapsedNodes((prev) => {
      if (prev.has(nodeId)) {
        const next = new Set(prev);
        next.delete(nodeId);
        return next;
      }
      return prev;
    });
  }, []);

  const handleRenameNode = useCallback((nodeId, newLabel) => {
    setTreeData((prev) => renameNode(prev, nodeId, newLabel));
  }, []);

  // ---- Compute layout ----
  const { layoutedNodes, layoutedEdges, matchCount } = useMemo(() => {
    const { nodes: flatNodes, edges: flatEdges } = flattenTree(treeData, collapsedNodes);
    const lowerSearch = searchTerm.toLowerCase().trim();
    let matches = 0;

    const nodesWithData = flatNodes.map((node) => {
      const isMatch = lowerSearch.length > 0 && node.data.label.toLowerCase().includes(lowerSearch);
      if (isMatch) matches++;
      return {
        ...node,
        data: {
          ...node.data,
          isHighlighted: isMatch,
          onToggleCollapse: handleToggleCollapse,
          onAddChild: handleAddChild,
          onDeleteNode: handleDeleteNode,
          onRenameNode: handleRenameNode,
        },
      };
    });

    const { nodes: positioned, edges: positionedEdges } = getLayoutedElements(nodesWithData, flatEdges, 'TB');
    return { layoutedNodes: positioned, layoutedEdges: positionedEdges, matchCount: matches };
  }, [treeData, collapsedNodes, searchTerm, handleToggleCollapse, handleAddChild, handleDeleteNode, handleRenameNode]);

  const [nodes, setNodes, onNodesChange] = useNodesState(layoutedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutedEdges);

  useEffect(() => {
    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
  }, [layoutedNodes, layoutedEdges, setNodes, setEdges]);

  const maxDepth = useMemo(() => getMaxDepth(nodes), [nodes]);

  const miniMapNodeColor = useCallback((node) => {
    if (node.data?.isHighlighted) return '#d9a441';
    if (node.data?.depth === 0) return '#4a7c59';
    return '#c8ab88';
  }, []);

  return (
    <div className="tree-flow-container">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3, maxZoom: 1.5 }}
        minZoom={0.1}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={true}
        selectNodesOnDrag={false}
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1.2} color="#d4bea5" />
        <Controls showInteractive={false} className="tree-flow__controls" />
        <MiniMap
          nodeColor={miniMapNodeColor}
          maskColor="rgba(112, 82, 56, 0.14)"
          className="tree-flow__minimap"
          pannable
          zoomable
        />

        <Panel position="top-left" className="tree-flow__panel tree-flow__panel--search">
          <SearchBar searchTerm={searchTerm} onSearchChange={setSearchTerm} matchCount={matchCount} />
        </Panel>

        <Panel position="top-right" className="tree-flow__panel tree-flow__panel--controls">
          <TreeControls
            onExpandAll={handleExpandAll}
            onCollapseAll={handleCollapseAll}
            totalNodes={totalNodeCount}
            visibleNodes={nodes.length}
            maxDepth={maxDepth}
          />
        </Panel>
      </ReactFlow>
    </div>
  );
};

export default TreeFlow;
