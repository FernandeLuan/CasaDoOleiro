const {initializeApp,applicationDefault}=require('firebase-admin/app');
const {getAuth}=require('firebase-admin/auth');
const {getFirestore,Timestamp,FieldValue}=require('firebase-admin/firestore');

const PROJECT_ID=process.env.GCLOUD_PROJECT||process.env.GOOGLE_CLOUD_PROJECT||'casadooleiro-35c4e';
initializeApp({credential:applicationDefault(),projectId:PROJECT_ID});
const auth=getAuth(),db=getFirestore();

async function main(){
  let pageToken,scanned=0,updated=0,withoutLogin=0,missingProfile=0,batch=db.batch(),pending=0;
  do{
    const page=await auth.listUsers(1000,pageToken);
    for(const user of page.users){
      scanned++;
      const ref=db.doc(`users/${user.uid}`),snapshot=await ref.get();
      if(!snapshot.exists){missingProfile++;continue}
      const lastSignIn=Date.parse(user.metadata?.lastSignInTime||'');
      if(!Number.isFinite(lastSignIn)){withoutLogin++;continue}
      const current=snapshot.get('lastLoginAt');
      const currentDate=current?.toDate?current.toDate():current?.seconds?new Date(current.seconds*1000):current?new Date(current):null;
      if(currentDate&&Number.isFinite(currentDate.getTime())&&Math.abs(currentDate.getTime()-lastSignIn)<1000)continue;
      batch.update(ref,{lastLoginAt:Timestamp.fromDate(new Date(lastSignIn)),lastLoginSource:'firebase_auth_metadata',lastLoginSyncedAt:FieldValue.serverTimestamp()});
      pending++;updated++;
      if(pending===450){await batch.commit();batch=db.batch();pending=0}
    }
    pageToken=page.pageToken;
  }while(pageToken);
  if(pending)await batch.commit();
  console.log('\nSincronização de último acesso concluída.');
  console.log(`Contas verificadas: ${scanned}`);
  console.log(`Últimos acessos atualizados: ${updated}`);
  console.log(`Contas sem lastSignInTime no Authentication: ${withoutLogin}`);
  console.log(`Contas sem documento users/{uid}: ${missingProfile}`);
  console.log('\nNenhuma conta foi criada, ativada, desativada ou excluída.');
}
main().catch(error=>{console.error('Falha ao sincronizar últimos acessos:',error);if(/credential|default credentials|Could not load/i.test(String(error?.message||'')))console.error('No Cloud Shell, rode: gcloud auth application-default login');process.exitCode=1});
