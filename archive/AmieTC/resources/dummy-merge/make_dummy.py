"""Three tiny ONNX graphs to merge, view and debug: python make_dummy.py

    left    x [1,4]        -> Gemm -> Relu    -> features [1,3]
    right   features [1,3] -> Gemm -> Softmax -> scores [1,2]
    wrong   as right, but it wants features [1,5]: merging it after left must be refused

For x = [1, 2, 3, 4]:
    Gemm      [1+2, 3-4, 0.5*4+0.5] = [3, -1, 2.5]
    Relu      [3, 0, 2.5]                               = features
    Gemm      [3-2.5, 0+2.5-1]      = [0.5, 1.5]
    Softmax   [0.2689, 0.7311]                          = scores
"""
import onnx
from onnx import TensorProto, checker, helper


def graph(name, source, target, activation, weights, bias):
    """Gemm (source * weights + bias), then the activation. A row of weights per input value, a column per output value."""
    rows, columns = len(weights), len(bias)
    nodes = [
        helper.make_node("Gemm", [source, "weights", "bias"], ["sum"], name=f"{name}_gemm"),
        helper.make_node(activation, ["sum"], [target], name=f"{name}_{activation.lower()}"),
    ]
    made = helper.make_graph(
        nodes, name,
        [helper.make_tensor_value_info(source, TensorProto.FLOAT, [1, rows])],
        [helper.make_tensor_value_info(target, TensorProto.FLOAT, [1, columns])],
        [
            helper.make_tensor("weights", TensorProto.FLOAT, [rows, columns], [w for row in weights for w in row]),
            helper.make_tensor("bias", TensorProto.FLOAT, [columns], bias),
        ],
    )
    model = helper.make_model(made, producer_name="make_dummy", ir_version=8, opset_imports=[helper.make_opsetid("", 17)])
    checker.check_model(model, full_check=True)
    onnx.save(model, f"{name}.onnx")


graph("left", "x", "features", "Relu",
      weights=[[1, 0, 0],
               [1, 0, 0],
               [0, 1, 0],
               [0, -1, 0.5]],
      bias=[0, 0, 0.5])

graph("right", "features", "scores", "Softmax",
      weights=[[1, 0],
               [0, 1],
               [-1, 1]],
      bias=[0, -1])

graph("wrong", "features", "scores", "Softmax",
      weights=[[1, 0], [0, 1], [-1, 1], [0, 0], [0, 0]],
      bias=[0, -1])
