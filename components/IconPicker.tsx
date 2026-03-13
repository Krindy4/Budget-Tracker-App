import { View, Text, TouchableOpacity, FlatList } from "react-native";

const icons = [
  "🍔","🍕","🍎","☕","🍺",
  "🚗","✈️","🚕","🚆","⛽",
  "🛒","🛍️","👕","💻",
  "💰","💳","🏦","📈",
  "🎬","🎮","🎵","⚽",
  "💡","🏠","📱"
];

export default function IconPicker({onSelect}:any){

  return(
    <FlatList
      data={icons}
      numColumns={5}
      keyExtractor={(item)=>item}
      renderItem={({item})=>(
        <TouchableOpacity
          onPress={()=>onSelect(item)}
          style={{
            padding:12,
            margin:6,
            backgroundColor:"#f0f0f0",
            borderRadius:10,
            alignItems:"center"
          }}
        >
          <Text style={{fontSize:26}}>{item}</Text>
        </TouchableOpacity>
      )}
    />
  )
}